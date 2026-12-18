import { sameShape } from './contracts';

/**
 * Decides whether code written for the old shape keeps working with the new one.
 * Understands function signatures in TypeScript and Python, and TypeScript interfaces.
 * Anything it cannot read counts as breaking, so a doubt never becomes a green light.
 */

interface Param {
  name: string;
  type: string;
  optional: boolean;
  rest: boolean;
}

interface Signature {
  generics: string;
  params: Param[];
  returns: string;
}

const OPEN = '([{<';
const CLOSE = ')]}>';

/** Walks over text outside quotes and brackets. Calls `at` for every top-level character. */
function scan(text: string, from: number, at: (char: string, index: number) => boolean | void): number {
  let depth = 0;
  let quote = '';
  for (let i = from; i < text.length; i++) {
    const c = text[i]!;
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
      continue;
    }
    if (depth === 0 && at(c, i)) return i;
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if (OPEN.includes(c)) depth++;
    // The ">" in "=>" and "->" does not close anything.
    else if (CLOSE.includes(c) && !(c === '>' && /[=-]/.test(text[i - 1] ?? ''))) depth--;
    if (depth < 0) return -1;
  }
  return quote || depth !== 0 ? -1 : text.length;
}

function split(text: string, separator: string): string[] | undefined {
  const parts: string[] = [];
  let start = 0;
  const end = scan(text, 0, (c, i) => {
    if (c === separator) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  });
  if (end < 0) return undefined;
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Index just after the bracket that closes the one at `open`, or -1. */
function afterBracket(text: string, open: number): number {
  const inner = scan(text, open + 1, (c) => CLOSE.includes(c) && c !== '>');
  return inner < 0 || inner >= text.length ? -1 : inner + 1;
}

function parseSignature(shape: string): Signature | undefined {
  const head = /^(?:(?:export|default|async|function|def)\s+)*[\w$]+\s*/.exec(shape);
  if (!head) return undefined;
  let at = head[0].length;
  let generics = '';
  if (shape[at] === '<') {
    let depth = 0;
    const start = at;
    for (; at < shape.length; at++) {
      if (shape[at] === '<') depth++;
      else if (shape[at] === '>' && shape[at - 1] !== '=' && --depth === 0) break;
    }
    generics = shape.slice(start, ++at);
  }
  if (shape[at] !== '(') return undefined;
  const end = afterBracket(shape, at);
  const list = end < 0 ? undefined : split(shape.slice(at + 1, end - 1), ',');
  if (!list) return undefined;
  const params: Param[] = [];
  for (const raw of list) {
    // "{ a, b }: Options" unpacks one value inside the function. Callers only see its type.
    const unpacked = /^[{[]/.test(raw) ? afterBracket(raw, 0) : 0;
    if (unpacked < 0 || (unpacked && !/^\s*\??\s*:/.test(raw.slice(unpacked)))) return undefined;
    const text = unpacked ? `unpacked${raw.slice(unpacked)}` : raw;
    const match = /^(\.\.\.|\*\*?)?\s*([\w$]*)(\?)?\s*(?::\s*([\s\S]*?))?(\s*(?<![=!<>])=(?![=>])[\s\S]*)?$/.exec(text);
    // Rare forms are left to a person.
    if (!match || (!match[2] && !match[1] && text !== '/')) return undefined;
    params.push({ name: match[2] || text, type: match[4]?.trim() ?? '', optional: !!match[3] || !!match[5] || !!match[1], rest: !!match[1] || text === '/' });
  }
  const tail = shape.slice(end).trim().replace(/;$/, '');
  if (tail && !/^(:|->)/.test(tail)) return undefined;
  return { generics, params, returns: tail.replace(/^(:|->)\s*/, '') };
}

/** True when every value allowed by `part` is also allowed by `whole`, judged by union members only. */
function within(part: string, whole: string): boolean {
  if (sameShape(part, whole)) return true;
  if (!part || !whole) return false;
  const [a, b] = [split(part, '|'), split(whole, '|')];
  return !!a && !!b && a.every((x) => b.some((y) => sameShape(x, y)));
}

function signatureHolds(before: Signature, after: Signature, namesMatter: boolean): boolean {
  if (!sameShape(before.generics, after.generics)) return false;
  // Callers read the result, so it may become narrower but never wider.
  if (!within(after.returns, before.returns)) return false;
  for (const [i, old] of before.params.entries()) {
    const now = after.params[i];
    if (!now || now.rest !== old.rest || (old.optional && !now.optional)) return false;
    // Without types, another name may mean another thing.
    if ((namesMatter || old.rest || !old.type) && now.name !== old.name) return false;
    // Callers pass the value in, so it may become wider but never narrower.
    if (!within(old.type, now.type)) return false;
  }
  return after.params.slice(before.params.length).every((p) => p.optional);
}

function parseInterface(shape: string): Map<string, string> | undefined {
  const match = /^interface\s+([\w$]+)\s*\{([\s\S]*)\}$/.exec(shape.trim().replace(/;$/, ''));
  const members = match && split(match[2]!, ';')?.flatMap((m) => split(m, ',') ?? [m]);
  if (!members) return undefined;
  const found = new Map<string, string>([['', match[1]!]]);
  for (const member of members) {
    const name = /^(?:readonly\s+)?([\w$]+)(\?)?\s*:/.exec(member);
    if (!name) return undefined;
    found.set(name[1]!, member);
  }
  return found;
}

/** True when callers cannot tell the two shapes apart. Another parameter name in TypeScript makes no difference to them. */
export function sameForCallers(contract: string, a: string | undefined, b: string | undefined): boolean {
  return sameShape(a, b) || (staysCompatible(contract, a, b) && staysCompatible(contract, b, a));
}

export function staysCompatible(contract: string, before: string | undefined, after: string | undefined): boolean {
  if (!before || !after) return false;
  // A shape that was cut off at the length limit cannot be judged.
  if (before.endsWith('...') || after.endsWith('...')) return false;
  if (sameShape(before, after)) return true;
  const [oldFields, newFields] = [parseInterface(before), parseInterface(after)];
  if (oldFields && newFields) {
    for (const [name, text] of oldFields) if (!sameShape(text, newFields.get(name))) return false;
    return [...newFields].every(([name, text]) => oldFields.has(name) || /^(?:readonly\s+)?[\w$]+\?/.test(text));
  }
  const [oldSignature, newSignature] = [parseSignature(before), parseSignature(after)];
  // Python callers may name their arguments.
  return !!oldSignature && !!newSignature && signatureHolds(oldSignature, newSignature, /\.py#/.test(contract));
}
