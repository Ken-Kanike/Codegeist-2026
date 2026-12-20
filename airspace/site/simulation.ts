import { assess, decideAgreement, emptyBoard, filePlan, proposeAgreement } from '../src/core/engine';
import { landingOrder } from '../src/core/order';
import { withSamplePlans, SAMPLE_REPO } from '../src/sample';

export function simulate(reader: string, writer: string, accept: boolean) {
  const now = 120000;
  const sample = withSamplePlans(emptyBoard(SAMPLE_REPO), 'visitor', now);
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
  if (conflict) {
    const proposal = proposeAgreement(board, {
      id: 'demo', ownerId: refund.ownerId, workItem: refund.workItem,
      contract: change.contract, shape: change.after!, note: 'Update the report to pass refund options.',
    }, now);
    board = accept ? decideAgreement(proposal.board, {
      id: 'demo', accept: true, decidedBy: 'visitor',
    }, now).board : proposal.board;
  }
  return {
    change, conflict, steps: landingOrder(board, now).steps,
    verdicts: board.plans.map(plan => assess(board, plan, now).verdict),
  };
}
