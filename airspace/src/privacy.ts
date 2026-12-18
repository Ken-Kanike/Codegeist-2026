import { prune } from './core/engine';
import { accountsOn, eraseAccounts } from './core/privacy';
import type { BoardStore } from './store';

type Report = (accounts: { accountId: string; updatedAt: string }[]) => Promise<{ accountId: string; status: string }[]>;

/**
 * Runs once a week. Deletes what has expired, tells Atlassian whose account ids we still hold,
 * and erases the ids of closed accounts. "updated" needs nothing: we store no name or email that could be old.
 */
export async function weeklyPrivacy(store: BoardStore, report: Report, now = Date.now()): Promise<{ reported: number; erased: number }> {
  const repos = await store.all();
  const boards = [];
  for (const repo of repos) {
    boards.push(await store.update(repo, (board) => { const kept = prune(board, now); return { board: kept, result: kept }; }));
  }
  const accounts = accountsOn(boards);
  const closed = (accounts.length ? await report(accounts) : []).filter((a) => a.status === 'closed').map((a) => a.accountId);
  if (closed.length) for (const repo of repos) await store.update(repo, (board) => ({ board: eraseAccounts(board, closed), result: null }));
  return { reported: accounts.length, erased: closed.length };
}
