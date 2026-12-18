import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('@forge/kvs', () => import('./kvs-stand-in'));
import { assess, decideAgreement, emptyBoard, filePlan, getPlan, proposeAgreement } from '../src/core/engine';
import { Board } from '../src/core/types';
import { weeklyPrivacy } from '../src/privacy';
import { forgeStore } from '../src/store';
import { db } from './kvs-stand-in';

const HOUR = 3_600_000;
const NOW = Date.UTC(2026, 11, 18, 12);
const CALC = 'code:src/calc.ts#refund';
const plan = (workItem: string, ownerId: string, extra = {}) => ({ workItem, summary: '', ownerId, files: [], changes: [], reliesOn: [], ...extra });
const save = (board: Board) => forgeStore.update(board.repo, () => ({ board, result: null }));

describe('weekly privacy report', () => {
  beforeEach(() => db.clear());

  it('reports each account once, with its oldest date, and deletes what has expired', async () => {
    await save(filePlan(emptyBoard('a/old'), plan('A-1', 'gone'), NOW - 9 * HOUR).board);
    await save(filePlan(emptyBoard('a/one'), plan('B-1', 'ana'), NOW - 2 * HOUR).board);
    await save(filePlan(emptyBoard('a/two'), plan('C-1', 'ana'), NOW - HOUR).board);
    const report = vi.fn(async () => []);
    expect(await weeklyPrivacy(forgeStore, report, NOW)).toEqual({ reported: 1, erased: 0 });
    expect(report).toHaveBeenCalledWith([{ accountId: 'ana', updatedAt: new Date(NOW - 2 * HOUR).toISOString() }]);
    expect(JSON.stringify([...db.values()])).not.toContain('gone');
  });

  it('erases a closed account and still protects other work', async () => {
    const at = NOW - HOUR;
    let board = filePlan(emptyBoard('a/b'), plan('P-1', 'closed-1', { reliesOn: [{ contract: CALC, since: 0 }] }), at).board;
    board = filePlan(board, plan('P-2', 'ana', { changes: [{ contract: CALC, kind: 'signature', before: 'refund(a: A): B', after: 'refund(o: O): B', since: 0 }] }), at + 1).board;
    board = proposeAgreement(board, { id: 'x', workItem: 'P-2', ownerId: 'ana', contract: CALC, shape: 'refund(o: O): B', note: '' }, at + 2).board;
    const before = assess(board, getPlan(board, 'P-2'), NOW).verdict;
    expect(before).toBe('hold');
    board = decideAgreement(board, { id: 'x', accept: false, decidedBy: 'closed-2' }, at + 3).board;
    await save(board);
    const done = await weeklyPrivacy(forgeStore, async (accounts) => accounts.map(({ accountId }) => ({ accountId, status: accountId === 'ana' ? 'updated' : 'closed' })), NOW);
    const after = await forgeStore.read('a/b');
    expect(done).toEqual({ reported: 3, erased: 2 });
    expect(JSON.stringify(after)).not.toContain('closed-');
    expect(getPlan(after, 'P-2').ownerId).toBe('ana');
    expect(assess(after, getPlan(after, 'P-2'), NOW).verdict).toBe('hold');
  });

  it('asks Atlassian nothing when nothing is stored', async () => {
    const report = vi.fn(async () => []);
    expect(await weeklyPrivacy(forgeStore, report, NOW)).toEqual({ reported: 0, erased: 0 });
    expect(report).not.toHaveBeenCalled();
  });
});
