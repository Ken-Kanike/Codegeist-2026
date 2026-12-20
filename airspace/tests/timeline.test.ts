import { describe, expect, it, vi } from 'vitest';
vi.mock('@forge/api', () => ({ default: {}, route: String.raw }));
import { emptyBoard } from '../src/core/engine';
import { TIMELINE_LENGTH, namedWorkItems, record } from '../src/core/timeline';
import { Board, TimelineEvent } from '../src/core/types';
import { redact } from '../src/jira';
import { createService } from '../src/service';

const CALC = 'code:src/calc.ts#refund';
const CHANGE = `${CALC} | signature | refund(amount: number): number ==> refund(options: Options): number`;
const repo = 'acme/payments';

function setup(hidden: string[] = []) {
  let board: Board = emptyBoard(repo);
  let time = 1000;
  const service = createService(
    { read: async () => board, list: async () => [repo], update: async (_r, change) => { const done = change(board); board = done.board; return done.result; } },
    { getSummary: async (key) => key, canEdit: async () => true, hiddenKeys: async (b) => new Set(namedWorkItems(b).filter((key) => hidden.includes(key))), redact },
    () => time++,
  );
  const story = async () => (await service.board({ repo })).timeline.map((e) => [e.type, e.workItem, e.verdict ?? e.reason, e.others.join()].filter(Boolean).join(' '));
  return { service, story, board: () => board };
}

describe('timeline', () => {
  it('tells the whole story in order, with no account id', async () => {
    const { service, story, board } = setup();
    await service.filePlan({ repo, workItem: 'PAY-14', reliesOn: CALC }, 'user-1');
    await service.filePlan({ repo, workItem: 'PAY-12', changes: CHANGE }, 'user-2');
    const { agreement } = await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'refund(options: Options): number' }, 'user-2');
    await service.finishPlan({ repo, workItem: 'PAY-14', scanned: true }, 'user-1');
    await service.decide({ repo, id: agreement.id, accept: true }, 'user-3');
    await service.finishPlan({ repo, workItem: 'PAY-12', actualChanges: CHANGE }, 'user-2');
    await service.finishPlan({ repo, workItem: 'PAY-14', scanned: true }, 'user-1');
    expect(await story()).toEqual([
      'filed PAY-14 clear', 'filed PAY-12 hold PAY-14', 'proposed PAY-12 PAY-14', 'refused PAY-14 waiting PAY-12',
      'accepted PAY-12 PAY-14', 'landed PAY-12', 'landed PAY-14',
    ]);
    expect(JSON.stringify(board().events)).not.toContain('user-');
  });

  it('never names hidden work, even after its plan is gone', async () => {
    const { service, board } = setup(['SEC-1']);
    await service.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'a');
    await service.filePlan({ repo, workItem: 'PAY-12', changes: CHANGE }, 'a');
    await service.withdraw({ repo, workItem: 'SEC-1' });
    expect(board().plans.map((p) => p.workItem)).toEqual(['PAY-12']);
    const view = await service.board({ repo });
    expect(view.timeline.map((e) => e.type)).toEqual(['filed']);
    expect(view.hiddenPlans).toBe(0);
    expect(JSON.stringify(view)).not.toContain('SEC-1');
  });

  it('does not name hidden work to the person who decides', async () => {
    const { service } = setup(['SEC-1']);
    await service.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'a');
    await service.filePlan({ repo, workItem: 'PAY-12', changes: CHANGE }, 'b');
    const { agreement } = await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'refund(options: Options): number' }, 'b');
    const decided = await service.decide({ repo, id: agreement.id, accept: true }, 'c');
    expect(decided).toMatchObject({ status: 'accepted', parties: ['PAY-12', 'a work item you cannot see'] });
  });

  it('keeps the agreed and the real shape of a broken promise, without naming hidden work', async () => {
    const { service } = setup(['SEC-1']);
    await service.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'a');
    await service.filePlan({ repo, workItem: 'PAY-12', changes: CHANGE }, 'b');
    const { agreement } = await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'refund(options: Options): number' }, 'b');
    await service.decide({ repo, id: agreement.id, accept: true }, 'c');
    const wrong = 'refund(amount: number, note: string): number /* SEC-1 */';
    await service.finishPlan({ repo, workItem: 'PAY-12', actualChanges: `${CALC} | signature | refund(amount: number): number ==> ${wrong}` }, 'b');
    const { timeline } = await service.board({ repo });
    expect(timeline.at(-1)).toMatchObject({ type: 'refused', reason: 'broken', shapes: { agreed: 'refund(options: Options): number' } });
    expect(timeline.at(-1)!.shapes!.actual).toContain('note: string');
    expect(JSON.stringify(timeline)).not.toContain('SEC-1');
  });

  it('leaves the history out of the reply to agents', async () => {
    const { service } = setup();
    await service.filePlan({ repo, workItem: 'PAY-12', changes: CHANGE }, 'a');
    expect(await service.listPlans({ repo })).not.toHaveProperty('timeline');
  });

  it('stays short, and does not list the same call twice in a row', () => {
    const event = (at: number, workItem: string): TimelineEvent => ({ at, type: 'landed', workItem, others: [] });
    let board = record(record(emptyBoard(repo), event(1, 'A-1')), event(2, 'A-1'));
    expect(board.events).toEqual([event(2, 'A-1')]);
    for (let i = 0; i < 80; i++) board = record(board, event(i, `A-${i}`));
    expect(board.events).toHaveLength(TIMELINE_LENGTH);
  });
});
