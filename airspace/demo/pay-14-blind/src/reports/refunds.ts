import { calculateRefund, type Order } from '../refunds/calc.ts';

export function totalRefunded(requests: { order: Order; amount: number }[]): number {
  return requests.reduce((sum, r) => sum + calculateRefund(r.order, r.amount), 0);
}
