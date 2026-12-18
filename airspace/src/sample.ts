import { filePlan } from './core/engine';
import { parseChanges, parseReliesOn } from './core/contracts';
import { recordFiled } from './core/timeline';
import { Board } from './core/types';

/** Labelled sample data, so the app can be tried without an AI tool or a repository. */
export const SAMPLE_REPO = 'sample/payments';

const REFUND = 'code:src/refunds/calc.ts#calculateRefund';

export function withSamplePlans(board: Board, accountId: string, now: number): Board {
  const report = filePlan(
    { ...board, events: [], plans: board.plans.filter((p) => !p.sample), agreements: [] },
    {
      workItem: 'SAMPLE-14',
      summary: 'Monthly refund report',
      ownerId: accountId,
      files: ['src/reports/refunds.ts'],
      changes: [],
      reliesOn: parseReliesOn(REFUND, now - 60_000),
      sample: true,
    },
    now - 60_000,
  );
  const change = filePlan(
    recordFiled(report.board, report.plan, now - 60_000),
    {
      workItem: 'SAMPLE-12',
      summary: 'Add partial refunds',
      ownerId: accountId,
      files: ['src/refunds/calc.ts'],
      changes: parseChanges(
        `${REFUND} | signature | calculateRefund(order: Order, amount: number): number ==> calculateRefund(order: Order, options: RefundOptions): number`,
        now,
      ),
      reliesOn: [],
      sample: true,
    },
    now,
  );
  return recordFiled(change.board, change.plan, now);
}
