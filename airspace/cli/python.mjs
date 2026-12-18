import path from 'node:path';

/**
 * Reads Python source without running it and names its contracts.
 * Covers public functions, classes and constants at the top level of a file. Names that start with "_" are private.
 */

/** Blanks out comments and the inside of strings, so brackets and keywords in them do not count. Keeps every position. */
function mask(text) {
  let out = '';
  for (let i = 0; i < text.length; ) {
    const c = text[i];
    if (c === '#') {
      const end = text.indexOf('\n', i);
      const stop = end < 0 ? text.length : end;
      out += ' '.repeat(stop - i);
      i = stop;
    } else if (c === '"' || c === "'") {
      const quote = text.startsWith(c.repeat(3), i) ? c.repeat(3) : c;
      let end = i + quote.length;
      while (end < text.length && !text.startsWith(quote, end) && !(quote.length === 1 && text[end] === '\n')) end += text[end] === '\\' ? 2 : 1;
      end = Math.min(text.length, end + quote.length);
      out += text.slice(i, end).replace(/[^\n]/g, '_');
      i = end;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** Whole statements: lines joined while a bracket is open or a line ends in a backslash. */
function statements(text) {
  const clean = mask(text);
  const found = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i <= clean.length; i++) {
    const c = clean[i];
    if ('([{'.includes(c ?? ' ')) depth++;
    else if (')]}'.includes(c ?? ' ')) depth = Math.max(0, depth - 1);
    if (i < clean.length && (c !== '\n' || depth > 0 || clean[i - 1] === '\\')) continue;
    const code = clean.slice(start, i);
    if (code.trim()) found.push({ indent: /^[ \t]*/.exec(code)[0].replace(/\t/g, '        ').length, code: code.trim(), text: uncomment(text.slice(start, i), code).trim() });
    start = i + 1;
  }
  return found;
}

const uncomment = (text, code) => [...text].map((c, i) => (code[i] === ' ' && c !== ' ' ? ' ' : c)).join('');

/** Splits on a character that is outside every bracket. `code` is the masked twin of `text`. */
function split(text, code, separator) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= code.length; i++) {
    if ('([{'.includes(code[i] ?? ' ')) depth++;
    else if (')]}'.includes(code[i] ?? ' ')) depth--;
    if (i < code.length && !(depth === 0 && code[i] === separator)) continue;
    parts.push({ text: text.slice(start, i), code: code.slice(start, i) });
    start = i + 1;
  }
  return parts;
}

const squash = (text) => text.replace(/\\\n/g, ' ').replace(/\s+/g, ' ').replace(/([([{]) /g, '$1').replace(/,? ([)\]}])/g, '$1').trim();

/** "def total(a: int, tax=1) -> int:" becomes "total(a: int, tax = ...) -> int". The default value is not part of the contract. */
function signature({ text, code }, inClass) {
  const name = /^(?:async\s+)?def\s+(\w+)/.exec(code)?.[1];
  const open = code.indexOf('(');
  if (!name || open < 0) return undefined;
  let close = open;
  for (let depth = 0; close < code.length; close++) {
    if ('([{'.includes(code[close])) depth++;
    else if (')]}'.includes(code[close]) && --depth === 0) break;
  }
  const params = split(text.slice(open + 1, close), code.slice(open + 1, close), ',').filter((p) => p.code.trim()).map((p) => {
    const [head, ...value] = split(p.text, p.code, '=');
    return `${squash(head.text)}${value.length ? ' = ...' : ''}`;
  });
  if (inClass && /^(self|cls)$/.test(params[0] ?? '')) params.shift();
  const rest = split(text.slice(close + 1), code.slice(close + 1), ':')[0].text;
  const returns = squash(rest).replace(/^->\s*/, '');
  return { name, shape: `${name}(${params.join(', ')})${returns ? ` -> ${returns}` : ''}` };
}

const isPublic = (name) => !name.startsWith('_');

export function exportsOfPython(text) {
  const found = new Map();
  const all = statements(text);
  for (let i = 0; i < all.length; i++) {
    const s = all[i];
    if (s.indent > 0) continue;
    const fn = signature(s, false);
    if (fn) {
      if (isPublic(fn.name)) found.set(fn.name, fn.shape);
      continue;
    }
    const cls = /^class\s+(\w+)/.exec(s.code)?.[1];
    if (cls) {
      const bases = split(s.text, s.code, ':')[0].text.replace(/^class\s+\w+/, '');
      const body = [];
      const level = all[i + 1]?.indent ?? 0;
      for (let j = i + 1; j < all.length && all[j].indent > 0; j++) {
        if (all[j].indent !== level) continue;
        const method = signature(all[j], true);
        const field = /^(\w+)\s*:(?!=)/.exec(all[j].code)?.[1];
        if (method && (isPublic(method.name) || method.name === '__init__')) body.push(method.shape);
        else if (field && isPublic(field)) body.push(squash(split(all[j].text, all[j].code, '=')[0].text));
      }
      if (isPublic(cls)) found.set(cls, `class ${cls}${squash(bases)} { ${body.join('; ')} }`);
      continue;
    }
    const constant = /^(\w+)\s*(:(?!=)|=(?!=))/.exec(s.code);
    if (constant && isPublic(constant[1])) {
      found.set(constant[1], constant[2] === ':' ? squash(split(s.text, s.code, '=')[0].text) : `${constant[1]}: inferred`);
    }
  }
  return found;
}

/** Every imported name with the file it comes from. `name` is "*" for a whole module. */
export function importsOfPython(file, text, fileExists) {
  const found = [];
  for (const { code } of statements(text)) {
    const from = /^from\s+(\.*)\s*([\w.]*)\s+import\s+([\s\S]+)$/.exec(code.replace(/\\\n/g, ' '));
    if (from) {
      const [, dots, module, list] = from;
      const target = resolve(file, dots, module, fileExists);
      for (const part of list.replace(/[()]/g, ' ').split(',')) {
        const [name, alias] = part.trim().split(/\s+as\s+/);
        if (!name) continue;
        // "from pkg import mod" can name a file as well as something inside pkg.
        const submodule = name === '*' ? undefined : resolve(file, dots, [module, name].filter(Boolean).join('.'), fileExists);
        if (submodule) found.push({ target: submodule, name: '*' });
        else if (target) found.push({ target, name, as: alias ?? name, star: name === '*' });
      }
      continue;
    }
    const plain = /^import\s+([\s\S]+)$/.exec(code);
    for (const part of plain ? plain[1].split(',') : []) {
      const target = resolve(file, '', part.trim().split(/\s+as\s+/)[0], fileExists);
      if (target) found.push({ target, name: '*' });
    }
  }
  return found;
}

function resolve(file, dots, module, fileExists) {
  const parts = module.split('.').filter(Boolean);
  if (!dots && !parts.length) return undefined;
  const bases = [];
  let dir = path.posix.dirname(file);
  if (dots) {
    for (let i = 1; i < dots.length; i++) dir = path.posix.dirname(dir);
    bases.push(dir);
  } else {
    // An absolute import starts at a source root. We do not know which folder that is, so we look upwards.
    for (; dir !== '.'; dir = path.posix.dirname(dir)) bases.unshift(dir);
    bases.unshift('.', 'src');
  }
  return bases
    .flatMap((b) => [...(parts.length ? [path.posix.join(b, ...parts) + '.py'] : []), path.posix.join(b, ...parts, '__init__.py')])
    .find((c) => c !== file && fileExists(c));
}
