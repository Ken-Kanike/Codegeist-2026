import api, { route } from '@forge/api';
import { cleanText } from './core/contracts';
import { namedWorkItems } from './core/timeline';
import { AirspaceError, Board } from './core/types';

/** Every call runs as the signed-in user, so Jira's own permissions decide what they can see. */

export async function getSummary(workItem: string): Promise<string> {
  const response = await api.asUser().requestJira(route`/rest/api/3/issue/${workItem}?fields=summary`);
  if (response.status === 404 || response.status === 403) {
    throw new AirspaceError(`${workItem} does not exist, or you cannot see it.`);
  }
  if (!response.ok) throw new Error(`Jira returned ${response.status} for a work item lookup.`);
  const issue = await response.json();
  return cleanText(issue.fields?.summary, 200);
}

export async function canEdit(workItem: string): Promise<boolean> {
  const response = await api
    .asUser()
    .requestJira(route`/rest/api/3/mypermissions?issueKey=${workItem}&permissions=EDIT_ISSUES`);
  if (!response.ok) return false;
  return (await response.json()).permissions?.EDIT_ISSUES?.havePermission === true;
}

/** Returns the keys on the board that this user may NOT see, also those of work that is no longer active. */
export async function hiddenKeys(board: Board): Promise<Set<string>> {
  const keys = namedWorkItems(board);
  if (keys.length === 0) return new Set();
  const hidden = new Set(keys);
  for (let i = 0; i < keys.length; i += 100) {
    const response = await api.asUser().requestJira(route`/rest/api/3/issue/bulkfetch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ issueIdsOrKeys: keys.slice(i, i + 100), fields: ['summary'] }),
    });
    // If Jira does not answer, keep everything hidden rather than leak a key.
    if (!response.ok) continue;
    for (const issue of (await response.json()).issues ?? []) hidden.delete(issue.key);
  }
  return hidden;
}

const HIDDEN = 'a work item you cannot see';

/** Replaces hidden keys anywhere inside a reply, however deeply nested. */
export function redact<T>(value: T, hidden: Set<string>): T {
  if (hidden.size === 0) return value;
  const keys = [...hidden].sort((a, b) => b.length - a.length).join('|');
  const pattern = new RegExp(`\\b(${keys})\\b`, 'g');
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.replace(pattern, HIDDEN);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}
