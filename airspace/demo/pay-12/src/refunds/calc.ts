export interface Order {
  id: string;
  paid: number;
}

export interface RefundOptions {
  amount: number;
  reason: string;
}

/** Returns the amount to give back, never more than the customer paid. */
export function calculateRefund(order: Order, options: RefundOptions): number {
  if (!options.reason) throw new Error('A partial refund needs a reason');
  return Math.min(options.amount, order.paid);
}
