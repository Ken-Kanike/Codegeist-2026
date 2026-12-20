import { assess, decideAgreement, emptyBoard, filePlan, finishPlan, proposeAgreement } from '../src/core/engine';
import { landingOrder } from '../src/core/order';
import type { LandingReport } from '../src/core/types';
import { withSamplePlans, SAMPLE_REPO } from '../src/sample';

/** How far the visitor has gone. Each step includes the ones before it. */
export const STAGES = ['undecided', 'accepted', 'refused', 'changed', 'landed'] as const;
export type Stage = (typeof STAGES)[number];

// What an agent might build when it forgets the agreement: a third parameter instead of the options.
const MISTAKE = 'calculateRefund(order: Order, amount: number, reason: string): number';

export function simulate(reader: string, writer: string, stage: Stage) {
  const now = 120000;
  const ownerId = 'visitor';
  const sample = withSamplePlans(emptyBoard(SAMPLE_REPO), ownerId, now);
  const [report, refund] = sample.plans;
  const original = refund.changes[0];
  const change = writer === 'optional'
    ? { ...original, after: 'calculateRefund(order: Order, amount: number, reason?: string): number' }
    : original;
  const first = filePlan(emptyBoard(SAMPLE_REPO), reader === 'report' ? report : {
    ...report, summary: 'Monthly invoice report',
    reliesOn: [{ contract: 'code:src/invoices/calc.ts#calculateInvoice', since: report.filedAt }],
  }, report.filedAt);
  let { board } = filePlan(first.board, { ...refund, changes: [change],
    summary: writer === 'optional' ? 'Add an optional reason' : refund.summary }, now);
  const conflict = assess(board, board.plans[1], now).verdict === 'hold';
  const reached = (wanted: Stage) => conflict && STAGES.indexOf(stage) >= STAGES.indexOf(wanted);
  let check: LandingReport | undefined;
  let waiting: LandingReport | undefined;
  const land = (workItem: string, actual: typeof refund.changes) => {
    const done = finishPlan(board, { workItem, ownerId, actual }, now);
    board = done.board;
    return done.report;
  };
  if (conflict) {
    board = proposeAgreement(board, {
      id: 'demo', ownerId, workItem: refund.workItem,
      contract: change.contract, shape: change.after!, note: 'Update the report to pass refund options.',
    }, now).board;
  }
  if (reached('accepted')) board = decideAgreement(board, { id: 'demo', accept: true, decidedBy: ownerId }, now).board;
  if (reached('refused')) {
    check = land(refund.workItem, [{ ...change, after: MISTAKE }]);
    waiting = land(report.workItem, []);
  }
  if (reached('changed')) check = land(refund.workItem, [change]);
  if (reached('landed')) check = land(report.workItem, []);
  return {
    change, conflict, check, waiting, steps: landingOrder(board, now).steps,
    plans: [report, refund].map(({ workItem }) => {
      const plan = board.plans.find((p) => p.workItem === workItem)!;
      return plan.status === 'landed' ? 'landed' : assess(board, plan, now).verdict;
    }),
  };
}
