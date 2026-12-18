import { AirspaceError, Change, ChangeKind, Reliance } from './types';

/**
 * A contract is something one piece of work can break for another.
 *   code:src/refunds/calc.ts#calculateRefund   an exported symbol
 *   api:POST /refunds/{id}                     an HTTP endpoint
 *   table:refunds.amount                       a database table or column
 *   event:refund.created                       a message or event
 */
const KINDS = ['code', 'api', 'table', 'event'];
const CHANGE_KINDS: ChangeKind[] = ['add', 'signature', 'rename', 'remove', 'behaviour'];

export const LIMITS = { files: 200, contracts: 60, text: 500, id: 300 };

/** Removes control characters and caps length. All outside text passes through here. */
export function cleanText(value: unknown, max = LIMITS.text): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function normalizePath(path: string): string {
  const parts: string[] = [];
  for (const part of path.trim().replace(/\\/g, '/').split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts.join('/');
}

export function normalizeRepo(repo: unknown): string {
  const value = cleanText(repo, 200).replace(/\.git$/, '').toLowerCase();
  if (!/^[a-z0-9._-]+(\/[a-z0-9._-]+)*$/.test(value)) {
    throw new AirspaceError('repo must look like "owner/name".');
  }
  return value;
}

export function normalizeWorkItem(key: unknown): string {
  const value = cleanText(key, 50).toUpperCase();
  if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(value)) {
    throw new AirspaceError('workItem must be a Jira key such as PAY-12.');
  }
  return value;
}

export function normalizeContract(raw: string): string {
  const text = cleanText(raw, LIMITS.id);
  const colon = text.indexOf(':');
  const kind = text.slice(0, colon).toLowerCase();
  const name = text.slice(colon + 1).trim();
  if (colon < 1 || !KINDS.includes(kind) || !name) {
    throw new AirspaceError(
      `"${text}" is not a contract. Use code:path#name, api:METHOD /path, table:name.column or event:name.`,
    );
  }
  if (kind === 'code') {
    // Agents like to add a remark, such as "#total (agreed: ...)" or "#total(a: number)". Kept as part of the
    // name, it would match nothing, and the clash would go unseen. So the name ends where an identifier ends.
    const match = /^(.+?)#([\p{L}\p{N}_$][\p{L}\p{N}_$.-]*|\*)(?=$|[\s(:<,;])/u.exec(name);
    if (!match) throw new AirspaceError(`"${text}" needs a file and a name, such as code:src/calc.ts#total.`);
    return `code:${normalizePath(match[1]!)}#${match[2]!}`;
  }
  if (kind === 'api') {
    const match = /^([a-z]+)\s+(\/\S*)$/i.exec(name);
    if (!match) throw new AirspaceError(`"${text}" needs a method and a path, such as api:POST /refunds.`);
    // {id}, :id and <id> are the same parameter written three ways.
    const path = match[2]!.replace(/\{[^}]+\}|:[A-Za-z_]\w*|<[^>]+>/g, '{}').replace(/(.)\/+$/, '$1');
    return `api:${match[1]!.toUpperCase()} ${path}`;
  }
  return `${kind}:${name.replace(/\s+\(.*$/, '').toLowerCase()}`;
}

/** Members of a type literal may be separated by "," or ";", and the last one may have either or none. */
function unifyMembers(shape: string): string {
  const open: string[] = [];
  let out = '';
  for (const c of shape) {
    if ('([{<'.includes(c)) open.push(c);
    else if (')]}'.includes(c) || (c === '>' && !/[=-]$/.test(out))) open.pop();
    out += c === ',' && open.at(-1) === '{' ? ';' : c;
  }
  return out.replace(/;+}/g, '}');
}

/** Compares signatures without caring about spacing or how members and ends are separated. */
export function sameShape(a: string | undefined, b: string | undefined): boolean {
  const squash = (s: string | undefined) =>
    unifyMembers(cleanText(s).replace(/\s*([^\w\s$])\s*/g, '$1')).replace(/;+$/, '').replace(/,([)\]])/g, '$1');
  return squash(a) === squash(b);
}

function lines(value: unknown): string[] {
  return String(value ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

function capped<T>(items: T[], max: number, what: string): T[] {
  if (items.length > max) {
    throw new AirspaceError(`Too many ${what} (${items.length}). The limit is ${max}. Split the work item.`);
  }
  return items;
}

export function parseFiles(value: unknown): string[] {
  const files = lines(value).map((l) => normalizePath(cleanText(l, LIMITS.id))).filter(Boolean);
  return capped([...new Set(files)].sort(), LIMITS.files, 'files');
}

export function parseReliesOn(value: unknown, now: number): Reliance[] {
  const ids = [...new Set(lines(value).map(normalizeContract))].sort();
  return capped(ids, LIMITS.contracts, 'contracts').map((contract) => ({ contract, since: now }));
}

/** One change per line: `contract | kind | before ==> after`. The last part is optional. */
export function parseChanges(value: unknown, now: number): Change[] {
  const byContract = new Map<string, Change>();
  for (const line of lines(value)) {
    const [id = '', rawKind = '', ...rest] = line.split(' | ');
    const contract = normalizeContract(id);
    const kind = cleanText(rawKind).toLowerCase() as ChangeKind;
    if (!CHANGE_KINDS.includes(kind)) {
      throw new AirspaceError(`"${cleanText(rawKind)}" is not a change kind. Use one of: ${CHANGE_KINDS.join(', ')}.`);
    }
    const shapes = rest.join(' | ');
    // " ==> " separates the two shapes because "=>" appears in TypeScript types.
    const split = shapes.indexOf('==>');
    const before = cleanText(split >= 0 ? shapes.slice(0, split) : '');
    const after = cleanText(split >= 0 ? shapes.slice(split + 3) : shapes);
    byContract.set(contract, {
      contract,
      kind,
      since: now,
      ...(before ? { before } : {}),
      ...(after ? { after } : {}),
    });
  }
  return capped([...byContract.values()], LIMITS.contracts, 'contracts');
}

/** True when both ids mean the same contract. `code:file#*` means every export of a file. */
export function contractsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (!a.startsWith('code:') || !b.startsWith('code:')) return false;
  const [fileA, nameA] = splitCode(a);
  const [fileB, nameB] = splitCode(b);
  return fileA === fileB && (nameA === '*' || nameB === '*');
}

/** Same symbol name in a different file: worth a look, never enough to hold work. */
export function contractsMightMatch(a: string, b: string): boolean {
  if (!a.startsWith('code:') || !b.startsWith('code:')) return false;
  const [fileA, nameA] = splitCode(a);
  const [fileB, nameB] = splitCode(b);
  return fileA !== fileB && nameA === nameB && nameA !== '*' && nameA !== 'default';
}

function splitCode(id: string): [string, string] {
  const hash = id.lastIndexOf('#');
  return [id.slice(5, hash), id.slice(hash + 1)];
}
