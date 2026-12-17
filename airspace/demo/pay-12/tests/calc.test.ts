import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateRefund } from '../src/refunds/calc.ts';

test('a refund never exceeds what was paid', () => {
  assert.equal(calculateRefund({ id: 'A1', paid: 100 }, { amount: 250, reason: 'damaged' }), 100);
});

test('a partial refund needs a reason', () => {
  assert.throws(() => calculateRefund({ id: 'A1', paid: 100 }, { amount: 10, reason: '' }));
});
