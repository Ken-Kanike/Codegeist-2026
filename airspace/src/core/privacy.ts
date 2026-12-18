import { Board } from './types';

/** Takes the place of an account id that had to go. It equals no real account, so nobody can act as that person. */
export const ERASED = 'erased';

/** Every account id on these boards, with the time we first stored it. */
export function accountsOn(boards: Board[]): { accountId: string; updatedAt: string }[] {
  const oldest = new Map<string, number>();
  const note = (id: string | undefined, at: number) => {
    if (id && id !== ERASED) oldest.set(id, Math.min(at, oldest.get(id) ?? at));
  };
  for (const board of boards) {
    for (const p of board.plans) note(p.ownerId, p.filedAt);
    for (const a of board.agreements) note(a.decidedBy, a.decidedAt ?? a.createdAt);
  }
  return [...oldest].map(([accountId, at]) => ({ accountId, updatedAt: new Date(at).toISOString() }));
}

/** Removes these account ids. Plans and agreements stay, so other people's work is still protected. */
export function eraseAccounts(board: Board, ids: string[]): Board {
  const gone = new Set(ids);
  return {
    ...board,
    plans: board.plans.map((p) => (gone.has(p.ownerId) ? { ...p, ownerId: ERASED } : p)),
    agreements: board.agreements.map((a) => (a.decidedBy && gone.has(a.decidedBy) ? { ...a, decidedBy: ERASED } : a)),
  };
}
