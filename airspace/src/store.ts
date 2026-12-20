import { Filter, FilterConditions, kvs } from '@forge/kvs';
import { emptyBoard, prune } from './core/engine';
import { AirspaceError, Board } from './core/types';

/**
 * One document per repository, guarded by a revision number.
 * Two agents that file at the same instant cannot both be told "clear":
 * the second write fails its condition, reloads the board, and is judged again.
 */
const ENTITY = 'board';
const MAX_ATTEMPTS = 6;
const MAX_PAGES = 10;
/** Forge stores at most 240 KB in one value. */
const MAX_BYTES = 230_000;

interface Stored {
  repo: string;
  rev: number;
  doc: string;
}

// Forge keys cannot contain "/", and repository names cannot contain "#".
const keyOf = (repo: string) => `board:${repo.replace(/\//g, '#')}`;

export interface BoardStore {
  read(repo: string): Promise<Board>;
  /** Repositories with live plans, latest activity first. */
  list(): Promise<string[]>;
  /** Every stored repository, also those where everything has expired. */
  all(): Promise<string[]>;
  update<T>(repo: string, change: (board: Board) => { board: Board; result: T }): Promise<T>;
}

export const forgeStore: BoardStore = {
  async read(repo) {
    return (await load(repo)).board;
  },

  async all() {
    return (await stored()).map(({ repo }) => repo);
  },

  async list() {
    const found = await stored();
    // Leave out repositories where every plan has expired. The latest activity comes first.
    return found
      .map(({ repo, doc }) => ({ repo, plans: prune(JSON.parse(doc) as Board, Date.now()).plans }))
      .filter(({ plans }) => plans.length > 0)
      .map(({ repo, plans }) => ({ repo, last: Math.max(...plans.map((p) => p.updatedAt)) }))
      .sort((a, b) => b.last - a.last || (a.repo < b.repo ? -1 : 1))
      .map(({ repo }) => repo);
  },

  async update(repo, change) {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const { board, rev } = await load(repo);
      const { board: next, result } = change(board);
      const value: Stored = { repo, rev: rev + 1, doc: JSON.stringify(next) };
      if (new TextEncoder().encode(value.doc).length > MAX_BYTES) {
        throw new AirspaceError('The board of this repository is full. List fewer files and contracts, or let other plans land first.');
      }
      try {
        if (rev === 0) {
          await kvs.entity<Stored>(ENTITY).set(keyOf(repo), value, { keyPolicy: 'FAIL_IF_EXISTS' });
        } else {
          await kvs
            .transact()
            .set(keyOf(repo), value, {
              entityName: ENTITY,
              conditions: new Filter<Stored>().and('rev', FilterConditions.equalTo(rev)),
            })
            .execute();
        }
        return result;
      } catch (error) {
        // Retry only if someone else really did write first. Otherwise this is a true failure.
        if ((await load(repo)).rev === rev) throw error;
        await new Promise((r) => setTimeout(r, 40 * (attempt + 1) + Math.random() * 60));
      }
    }
    throw new AirspaceError('The board is busy. Try again in a few seconds.');
  },
};

async function stored(): Promise<Stored[]> {
  const found: Stored[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = kvs.entity<Stored>(ENTITY).query().index('repo').limit(50);
    const result = await (cursor ? query.cursor(cursor) : query).getMany();
    found.push(...result.results.map((r) => r.value));
    cursor = result.nextCursor;
    if (!cursor) break;
  }
  return found;
}

async function load(repo: string): Promise<{ board: Board; rev: number }> {
  const stored = await kvs.entity<Stored>(ENTITY).get(keyOf(repo));
  if (!stored) return { board: emptyBoard(repo), rev: 0 };
  return { board: JSON.parse(stored.doc) as Board, rev: stored.rev };
}
