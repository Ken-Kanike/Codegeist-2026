import { calculateRefund, type Order } from '../refunds/calc.ts';

export function totalRefunded(requests: { order: Order; amount: number }[]): number {
  return requests.reduce((sum, r) => sum + calculateRefund(r.order, { amount: r.amount, reason: 'report' }), 0);
}
