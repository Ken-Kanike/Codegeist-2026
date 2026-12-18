import path from 'node:path';
import ts from 'typescript';
import { exportsOfPython, importsOfPython } from './python.mjs';

/**
 * Reads TypeScript, JavaScript and Python source and names its contracts.
 * Only names and signatures leave this file. Source code never does.
 */

const EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs'];
const MAX_SHAPE = 500;
const printer = ts.createPrinter({ removeComments: true });

const isPython = (file) => file.endsWith('.py');
export const isSource = (file) => isPython(file) || (EXTENSIONS.some((e) => file.endsWith(e)) && !file.endsWith('.d.ts'));

const parse = (file, text) => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);

/** Returns a Map of exported name to its shape, for example "total(a: number): number". */
export function exportsOf(file, text) {
  if (isPython(file)) return shorten(exportsOfPython(text));
  const source = parse(file, text);
  const found = new Map();
  const locals = new Map();
  const print = (node) => squash(printer.printNode(ts.EmitHint.Unspecified, node, source));

  const signature = (name, fn) => {
    const generics = fn.typeParameters ? `<${fn.typeParameters.map(print).join(', ')}>` : '';
    const params = fn.parameters.map((p) => {
      // A default value makes the parameter optional. The value itself is not part of the contract.
      const optional = p.questionToken || p.initializer ? '?' : '';
      const rest = p.dotDotDotToken ? '...' : '';
      return `${rest}${print(p.name)}${optional}${p.type ? `: ${print(p.type)}` : ''}`;
    });
    return `${name}${generics}(${params.join(', ')})${fn.type ? `: ${print(fn.type)}` : ''}`;
  };

  for (const node of source.statements) {
    const flags = ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []).map((m) => m.kind) : [];
    const exported = flags.includes(ts.SyntaxKind.ExportKeyword);
    const isDefault = flags.includes(ts.SyntaxKind.DefaultKeyword);
    const declared = [];

    if (ts.isFunctionDeclaration(node)) {
      const name = node.name?.text ?? 'default';
      declared.push([name, signature(name, node)]);
    } else if (ts.isVariableStatement(node)) {
      for (const d of node.declarationList.declarations) {
        if (!ts.isIdentifier(d.name)) continue;
        const name = d.name.text;
        const value = d.initializer;
        const isFunction = value && (ts.isArrowFunction(value) || ts.isFunctionExpression(value));
        declared.push([name, isFunction && !d.type ? signature(name, value) : `${name}: ${d.type ? print(d.type) : 'inferred'}`]);
      }
    } else if (ts.isClassDeclaration(node)) {
      const name = node.name?.text ?? 'default';
      const members = node.members
        .filter((m) => !(ts.getModifiers(m) ?? []).some((x) => x.kind === ts.SyntaxKind.PrivateKeyword))
        .map((m) => {
          if (ts.isConstructorDeclaration(m)) return signature('constructor', m);
          if (ts.isMethodDeclaration(m)) return signature(print(m.name), m);
          if (ts.isPropertyDeclaration(m)) return `${print(m.name)}: ${m.type ? print(m.type) : 'inferred'}`;
          return '';
        })
        .filter(Boolean);
      declared.push([name, `class ${name} { ${members.join('; ')} }`]);
    } else if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isEnumDeclaration(node)) {
      declared.push([node.name.text, print(node).replace(/^export (default )?/, '')]);
    } else if (ts.isExportAssignment(node)) {
      found.set('default', 'default export');
    } else if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const e of node.exportClause.elements) found.set(e.name.text, { local: (e.propertyName ?? e.name).text });
    }
    for (const [name, shape] of declared) {
      locals.set(name, shape);
      if (exported) found.set(isDefault ? 'default' : name, shape);
    }
  }
  const result = new Map();
  for (const [name, shape] of found) {
    result.set(name, typeof shape === 'string' ? shape : (locals.get(shape.local) ?? `${name}: re-exported`));
  }
  return shorten(result);
}

const shorten = (shapes) =>
  new Map([...shapes].map(([name, s]) => [name, s.length > MAX_SHAPE ? `${s.slice(0, MAX_SHAPE - 3)}...` : s]));

/**
 * Lists contracts in OTHER files of this repository that this file imports.
 * With `read`, a name that is only passed on by an index file is followed to the file that defines it.
 */
export function reliesOnOf(file, text, fileExists, read) {
  const ids = importsOf(file, text, fileExists).map(({ target, name }) => {
    const origin = read ? follow(target, name, fileExists, read) : { target, name };
    return `code:${origin.target}#${origin.name}`;
  });
  return [...new Set(ids)].filter((id) => !id.startsWith(`code:${file}#`)).sort();
}

function follow(target, name, fileExists, read, seen = new Set()) {
  if (name === '*' || name === 'default' || seen.has(target)) return { target, name };
  seen.add(target);
  const text = read(target);
  const passed = importsOf(target, text, fileExists).filter((i) => (isPython(target) ? !i.star : i.exported));
  const direct = passed.find((i) => i.as === name && i.name !== '*');
  if (direct) return follow(direct.target, direct.name, fileExists, read, seen);
  if (exportsOf(target, text).has(name)) return { target, name };
  // "export * from" and "from x import *" do not say which names they pass on, so look inside.
  for (const i of importsOf(target, text, fileExists).filter((x) => x.star)) {
    const origin = follow(i.target, name, fileExists, read, seen);
    if (exportsOf(origin.target, read(origin.target)).has(origin.name)) return origin;
  }
  return { target, name };
}

/** Imports of a name that the other file does not have. */
export function brokenImports(file, text, fileExists, read) {
  const has = (target, name, seen = new Set()) => {
    if (name === '*' || seen.has(target)) return name === '*';
    seen.add(target);
    const inner = read(target);
    return exportsOf(target, inner).has(name) || importsOf(target, inner, fileExists).some((i) => i.as === name || (i.star && has(i.target, name, seen)));
  };
  return importsOf(file, text, fileExists)
    .filter(({ target, name }) => !has(target, name))
    .map(({ target, name }) => `${file}: imports "${name}" from ${target}, which does not have it`);
}

/** Imports as { target, name, as, exported, star }. `name` is "*" for a whole module. */
function importsOf(file, text, fileExists) {
  if (isPython(file)) return importsOfPython(file, text, fileExists);
  const found = [];
  for (const node of parse(file, text).statements) {
    if (!(ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) || !node.moduleSpecifier) continue;
    const target = resolveImport(file, node.moduleSpecifier.text, fileExists);
    if (!target) continue;
    const exported = ts.isExportDeclaration(node);
    const clause = exported ? undefined : node.importClause;
    const bindings = exported ? node.exportClause : clause?.namedBindings;
    if (clause?.name) found.push({ target, name: 'default', as: clause.name.text, exported });
    if (bindings && (ts.isNamedImports(bindings) || ts.isNamedExports(bindings))) {
      for (const e of bindings.elements) found.push({ target, name: (e.propertyName ?? e.name).text, as: e.name.text, exported });
    } else if (bindings || exported) {
      found.push({ target, name: '*', exported, star: exported && !bindings });
    }
  }
  return found;
}

function resolveImport(file, specifier, fileExists) {
  if (!specifier.startsWith('.')) return undefined;
  const base = path.posix.join(path.posix.dirname(file), specifier);
  const stem = base.replace(/\.(js|jsx|mjs|cjs)$/, '');
  const candidates = [base, ...EXTENSIONS.map((e) => stem + e), ...EXTENSIONS.map((e) => `${base}/index${e}`)];
  return candidates.find((c) => isSource(c) && !isPython(c) && fileExists(c));
}

/** Compares exports before and after. Returns lines in the format file-plan and finish-plan accept. */
export function diffExports(file, before, after) {
  const lines = [];
  const removed = [...before.keys()].filter((n) => !after.has(n));
  const added = [...after.keys()].filter((n) => !before.has(n));
  const anonymous = (name, shape) => shape.split(name).join('_');

  for (const name of removed) {
    const twin = added.find((n) => anonymous(n, after.get(n)) === anonymous(name, before.get(name)));
    if (twin) {
      added.splice(added.indexOf(twin), 1);
      lines.push(line(file, name, 'rename', before.get(name), after.get(twin)));
    } else {
      lines.push(line(file, name, 'remove', before.get(name), ''));
    }
  }
  for (const [name, shape] of after) {
    if (added.includes(name)) lines.push(line(file, name, 'add', '', shape));
    else if (before.has(name) && before.get(name) !== shape) {
      lines.push(line(file, name, 'signature', before.get(name), shape));
    }
  }
  return lines;
}

const line = (file, name, kind, before, after) => `code:${file}#${name} | ${kind} | ${before} ==> ${after}`.trim();
const squash = (text) => text.replace(/\s+/g, ' ').replace(/;$/, '').trim();
