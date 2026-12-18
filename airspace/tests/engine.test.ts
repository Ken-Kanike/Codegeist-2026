import { describe, expect, it } from 'vitest';
import { parseChanges, parseFiles, parseReliesOn } from '../src/core/contracts';
import { PLAN_LIFETIME, assess, decideAgreement, emptyBoard, filePlan, finishPlan, getPlan, proposeAgreement, prune, withdrawPlan } from '../src/core/engine';
import { Board } from '../src/core/types';

const CALC = 'code:src/calc.ts#refund';
const OLD = 'refund(amount: number): number';
const NEW = 'refund(options: Options): number';
const CHANGE = `${CALC} | signature | ${OLD} ==> ${NEW}`;

function file(board: Board, workItem: string, now: number, p: { changes?: string; reliesOn?: string; files?: string; owner?: string }) {
  return filePlan(
    board,
    {
      workItem,
      summary: '',
      ownerId: p.owner ?? 'me',
      files: parseFiles(p.files),
      changes: parseChanges(p.changes, now),
      reliesOn: parseReliesOn(p.reliesOn, now),
    },
    now,
  ).board;
}
const verdict = (b: Board, key: string, now: number) => assess(b, getPlan(b, key), now);

/** PAY-14 relies on the function first, then PAY-12 wants to change it. */
const clash = () => file(file(emptyBoard('a/b'), 'PAY-14', 1, { reliesOn: CALC, files: 'src/report.ts' }), 'PAY-12', 2, { changes: CHANGE, files: 'src/calc.ts' });

const agree = (board: Board, shape = NEW) => {
  const proposed = proposeAgreement(board, { id: 'x', workItem: 'PAY-12', ownerId: 'me', contract: CALC, shape, note: '' }, 3);
  return decideAgreement(proposed.board, { id: 'x', accept: true, decidedBy: 'human' }, 4).board;
};

describe('verdicts', () => {
  it('is clear when nothing overlaps', () => {
    const b = file(clash(), 'PAY-20', 3, { changes: 'table:users.email | remove', files: 'src/users.ts' });
    expect(verdict(b, 'PAY-20', 4)).toEqual({ verdict: 'clear', findings: [] });
  });

  it('holds a change that breaks someone who shares no file', () => {
    const result = verdict(clash(), 'PAY-12', 3);
    expect(result.verdict).toBe('hold');
    expect(result.findings[0]).toMatchObject({ type: 'breaks-other', otherWorkItem: 'PAY-14', subject: CALC });
  });

  it('never holds both sides, whoever files first', () => {
    const reversed = file(file(emptyBoard('a/b'), 'PAY-12', 1, { changes: CHANGE }), 'PAY-14', 2, { reliesOn: CALC });
    for (const b of [clash(), reversed]) {
      expect([verdict(b, 'PAY-12', 3).verdict, verdict(b, 'PAY-14', 3).verdict].sort()).toEqual(['caution', 'hold']);
    }
  });

  it('never holds both sides when filed in the same millisecond', () => {
    const b = file(file(emptyBoard('a/b'), 'PAY-14', 1, { reliesOn: CALC }), 'PAY-12', 1, { changes: CHANGE });
    expect([verdict(b, 'PAY-12', 3).verdict, verdict(b, 'PAY-14', 3).verdict].sort()).toEqual(['caution', 'hold']);
  });

  it('tells the other side what is changing, with the new shape', () => {
    expect(verdict(clash(), 'PAY-14', 3).findings[0]!.brief).toContain(NEW);
  });

  it('holds two plans that create the same thing', () => {
    const add = 'api:POST /refunds | add';
    const b = file(file(emptyBoard('a/b'), 'A-1', 1, { changes: add }), 'A-2', 2, { changes: add });
    expect(verdict(b, 'A-2', 3).findings[0]).toMatchObject({ type: 'duplicate-add', level: 'hold' });
  });

  it('only cautions on a shared file, since git will show it', () => {
    const b = file(file(emptyBoard('a/b'), 'A-1', 1, { files: 'src/x.ts' }), 'A-2', 2, { files: './src//x.ts' });
    expect(verdict(b, 'A-2', 3)).toMatchObject({ verdict: 'caution', findings: [{ type: 'same-file' }] });
  });

  it('only cautions on the same name in another file', () => {
    const b = file(clash(), 'PAY-30', 3, { reliesOn: 'code:lib/other.ts#refund' });
    expect(verdict(b, 'PAY-30', 4)).toMatchObject({ verdict: 'caution', findings: [{ type: 'possible-match' }] });
  });

  it('matches a namespace import against any export of that file', () => {
    const b = file(file(emptyBoard('a/b'), 'A-1', 1, { changes: CHANGE }), 'A-2', 2, { reliesOn: 'code:src/calc.ts#*' });
    expect(verdict(b, 'A-2', 3).verdict).toBe('hold');
  });
});

describe('right of way', () => {
  it('does not let a plan jump the queue by adding a contract later', () => {
    let b = file(emptyBoard('a/b'), 'A-1', 1, { files: 'README.md' });
    b = file(b, 'A-2', 2, { reliesOn: CALC });
    b = file(b, 'A-1', 3, { files: 'README.md', changes: CHANGE });
    expect(verdict(b, 'A-1', 4).verdict).toBe('hold');
    expect(verdict(b, 'A-2', 4).verdict).toBe('caution');
  });

  it('keeps the place of entries that were already declared', () => {
    let b = clash();
    b = file(b, 'PAY-14', 9, { reliesOn: `${CALC}\ntable:orders`, files: 'src/report.ts' });
    expect(verdict(b, 'PAY-14', 10).verdict).toBe('caution');
  });

  it('refuses to replace a plan filed by someone else', () => {
    expect(() => file(clash(), 'PAY-12', 5, { owner: 'stranger', files: 'a.ts' })).toThrow(/someone else/);
  });

  it('forgets a plan that expired', () => {
    expect(verdict(clash(), 'PAY-12', 1 + PLAN_LIFETIME).verdict).toBe('clear');
  });
});

describe('agreements', () => {
  it('clears both sides once a person accepts', () => {
    const b = agree(clash());
    expect(verdict(b, 'PAY-12', 5).verdict).toBe('clear');
    expect(verdict(b, 'PAY-14', 5).verdict).toBe('clear');
    expect(verdict(b, 'PAY-14', 5).findings[0]!.brief).toMatch(/Agreed shape.*Merge after PAY-12/);
  });

  it('changes nothing while it is only proposed or rejected', () => {
    const p = proposeAgreement(clash(), { id: 'x', workItem: 'PAY-12', ownerId: 'me', contract: CALC, shape: NEW, note: '' }, 3).board;
    expect(verdict(p, 'PAY-12', 4).verdict).toBe('hold');
    const r = decideAgreement(p, { id: 'x', accept: false, decidedBy: 'human' }, 4).board;
    expect(verdict(r, 'PAY-12', 5).verdict).toBe('hold');
  });

  it('holds again if the plan departs from what was agreed', () => {
    const b = file(agree(clash()), 'PAY-12', 6, { changes: `${CALC} | signature | refund(): void` });
    expect(verdict(b, 'PAY-12', 7)).toMatchObject({ verdict: 'hold' });
    expect(verdict(b, 'PAY-12', 7).findings[0]!.brief).toContain('no longer matches');
  });

  it('refuses a proposal when nobody else is involved', () => {
    const b = file(emptyBoard('a/b'), 'A-1', 1, { changes: CHANGE });
    expect(() => proposeAgreement(b, { id: 'x', workItem: 'A-1', ownerId: 'me', contract: CALC, shape: NEW, note: '' }, 2)).toThrow(/No other active plan/);
  });

  it('cannot be decided twice', () => {
    expect(() => decideAgreement(agree(clash()), { id: 'x', accept: false, decidedBy: 'h' }, 5)).toThrow(/already accepted/);
  });
});

describe('a proposal with nothing left to decide', () => {
  // PAY-12 came first, so it may land while PAY-14 is still proposing.
  const proposed = () => {
    const b = file(file(emptyBoard('a/b'), 'PAY-12', 1, { changes: CHANGE }), 'PAY-14', 2, { reliesOn: CALC });
    return proposeAgreement(b, { id: 'x', workItem: 'PAY-14', ownerId: 'me', contract: CALC, shape: 'refund(o: Other): number', note: '' }, 3).board;
  };

  it('closes once the change has landed, and the other side gets the real shape', () => {
    const landed = finishPlan(proposed(), { workItem: 'PAY-12', ownerId: 'me', actual: parseChanges(CHANGE, 4) }, 4);
    expect(landed.report.landed).toBe(true);
    expect(prune(landed.board, 5).agreements).toEqual([]);
    expect(() => decideAgreement(landed.board, { id: 'x', accept: true, decidedBy: 'human' }, 5)).toThrow('nothing left to decide');
    const other = verdict(landed.board, 'PAY-14', 5);
    expect(other.verdict).toBe('caution');
    expect(other.findings[0]!.brief).toContain(NEW);
  });

  it('closes once one of the two sides has expired', () => {
    expect(prune(proposed(), 4).agreements).toHaveLength(1);
    expect(prune(proposed(), 1 + PLAN_LIFETIME).agreements).toEqual([]);
  });
});

describe('withdrawing a plan', () => {
  it('frees the work that waited for it, and drops the open proposal', () => {
    const open = proposeAgreement(clash(), { id: 'x', workItem: 'PAY-12', ownerId: 'me', contract: CALC, shape: NEW, note: '' }, 3).board;
    const board = withdrawPlan(open, 'PAY-14', 4);
    expect(verdict(board, 'PAY-12', 5).verdict).toBe('clear');
    expect(board.agreements).toEqual([]);
  });
  it('keeps an accepted agreement while its change is still under way', () => {
    expect(withdrawPlan(agree(clash()), 'PAY-14', 5).agreements).toHaveLength(1);
    expect(withdrawPlan(agree(clash()), 'PAY-12', 5).agreements).toEqual([]);
  });
  it('refuses landed and unknown work', () => {
    const landed = finishPlan(file(emptyBoard('a/b'), 'A-1', 1, { files: 'a.ts' }), { workItem: 'A-1', ownerId: 'me' }, 2).board;
    expect(() => withdrawPlan(landed, 'A-1', 3)).toThrow(/already landed/);
    expect(() => withdrawPlan(landed, 'A-9', 3)).toThrow(/no plan/);
  });
});

describe('landing check', () => {
  const finish = (b: Board, workItem: string, actual?: string, now = 10) =>
    finishPlan(b, { workItem, ownerId: 'me', ...(actual === undefined ? {} : { actual: parseChanges(actual, now) }) }, now);

  it('lands when the code kept the agreement, ignoring spacing', () => {
    const { report } = finish(agree(clash()), 'PAY-12', `${CALC} | signature | refund( options : Options ) : number;`);
    expect(report).toMatchObject({ landed: true, verified: true, items: [{ result: 'kept' }] });
  });

  it('refuses when the code broke the agreement', () => {
    const { report } = finish(agree(clash()), 'PAY-12', `${CALC} | signature | refund(o: Other): number`);
    expect(report).toMatchObject({ landed: false, items: [{ result: 'broken', blocking: true }] });
  });

  it('refuses an agreed change with no scan to prove it', () => {
    expect(finish(agree(clash()), 'PAY-12').report).toMatchObject({ landed: false, verified: false, items: [{ result: 'missing' }] });
  });

  it('reports an undeclared change, and blocks it when someone relies on it', () => {
    const b = file(file(emptyBoard('a/b'), 'A-1', 1, { files: 'src/calc.ts' }), 'A-2', 2, { reliesOn: CALC });
    const { report, board } = finish(b, 'A-1', CHANGE);
    expect(report).toMatchObject({ landed: false, items: [{ result: 'undeclared', blocking: true }] });
    expect(verdict(board, 'A-2', 11).findings[0]).toMatchObject({ type: 'broken-by-other' });
  });

  it('makes the dependent side wait, then lets it land', () => {
    const b = agree(clash());
    expect(finish(b, 'PAY-14', '').report).toMatchObject({ landed: false, items: [{ result: 'waiting' }] });
    const after = finish(b, 'PAY-12', CHANGE).board;
    expect(finish(after, 'PAY-14', '', 11).report.landed).toBe(true);
  });

  it('does not land work that relies on a shape a person still has to decide', () => {
    const open = proposeAgreement(clash(), { id: 'x', workItem: 'PAY-12', ownerId: 'me', contract: CALC, shape: NEW, note: '' }, 3).board;
    const { board, report } = finish(open, 'PAY-14', '');
    expect(report).toMatchObject({ landed: false, items: [{ contract: CALC, result: 'waiting', blocking: true }] });
    expect(getPlan(board, 'PAY-14').status).toBe('active');
    const decide = (accept: boolean) => decideAgreement(board, { id: 'x', accept, decidedBy: 'human' }, 11).board;
    // Rejected: the old shape stands. Accepted: wait for the change itself.
    expect(finish(decide(false), 'PAY-14', '', 12).report.landed).toBe(true);
    expect(finish(decide(true), 'PAY-14', '', 12).report).toMatchObject({ landed: false, items: [{ detail: expect.stringMatching(/PAY-12 must land first/) }] });
  });

  // Found by real agents in crew run with-9.
  it('does not land a breaking change while code that already landed still uses the old shape', () => {
    const b = finish(clash(), 'PAY-14', '', 5).board;
    expect(verdict(b, 'PAY-12', 6)).toMatchObject({ verdict: 'caution', findings: [{ type: 'breaks-other', brief: expect.stringContaining('src/report.ts') }] });
    expect(() => proposeAgreement(b, { id: 'x', workItem: 'PAY-12', ownerId: 'me', contract: CALC, shape: NEW, note: '' }, 6)).toThrow(/PAY-14 has landed code/);
    const first = finish(b, 'PAY-12', CHANGE, 7);
    expect(first.report).toMatchObject({ landed: false, items: [{ result: 'outdated', blocking: true }] });
    // Trying again changes nothing. Taking on the calling file does.
    expect(finish(first.board, 'PAY-12', CHANGE, 8).report.landed).toBe(false);
    const refiled = file(first.board, 'PAY-12', 9, { changes: CHANGE, files: 'src/calc.ts\nsrc/report.ts' });
    expect(finish(refiled, 'PAY-12', CHANGE, 10).report.landed).toBe(true);
    // A change that keeps old calls working needs none of this.
    const harmless = `${CALC} | signature | ${OLD} ==> refund(amount: number, note?: string): number`;
    expect(finish(file(b, 'PAY-12', 6, { changes: harmless, files: 'src/calc.ts' }), 'PAY-12', harmless, 7).report.landed).toBe(true);
  });

  it('does not land work built before the shape it relies on changed, until it is filed again', () => {
    const start = file(file(emptyBoard('a/b'), 'PAY-12', 1, { changes: CHANGE, files: 'src/calc.ts' }), 'PAY-14', 2, { reliesOn: CALC, files: 'src/report.ts' });
    const b = finish(start, 'PAY-12', CHANGE, 3).board;
    const first = finish(b, 'PAY-14', '', 4);
    expect(first.report).toMatchObject({ landed: false, items: [{ result: 'outdated', detail: expect.stringContaining(NEW) }] });
    expect(finish(first.board, 'PAY-14', '', 5).report.landed).toBe(false);
    const refiled = file(first.board, 'PAY-14', 6, { reliesOn: CALC, files: 'src/report.ts' });
    expect(finish(refiled, 'PAY-14', '', 7).report.landed).toBe(true);
  });

  it('ignores an open proposal once nobody is still changing the contract', () => {
    const open = proposeAgreement(clash(), { id: 'x', workItem: 'PAY-12', ownerId: 'me', contract: CALC, shape: NEW, note: '' }, 3).board;
    const done = { ...open, plans: open.plans.map((p) => (p.workItem === 'PAY-12' ? { ...p, status: 'landed' as const, landedAt: 5 } : p)) };
    // The proposal does not block any more. The shape that landed does, until PAY-14 is filed again.
    expect(finish(done, 'PAY-14', '').report.items.map((i) => i.result)).toEqual(['outdated']);
    expect(finish(file(done, 'PAY-14', 11, { reliesOn: CALC }), 'PAY-14', '', 12).report.landed).toBe(true);
  });

  it('warns work that was under way when a change landed, but not work that started later', () => {
    let b = file(file(emptyBoard('a/b'), 'A-1', 1, { changes: CHANGE }), 'A-2', 2, { reliesOn: CALC });
    b = finish(b, 'A-1', CHANGE).board;
    b = file(b, 'A-3', 20, { reliesOn: CALC });
    expect(verdict(b, 'A-2', 21)).toMatchObject({ verdict: 'caution', findings: [{ type: 'broken-by-other' }] });
    expect(verdict(b, 'A-3', 21).verdict).toBe('clear');
  });
});
