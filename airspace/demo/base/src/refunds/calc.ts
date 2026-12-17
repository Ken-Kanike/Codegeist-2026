export interface Order {
  id: string;
  paid: number;
}

/** Returns the amount to give back, never more than the customer paid. */
export function calculateRefund(order: Order, amount: number): number {
  return Math.min(amount, order.paid);
}
