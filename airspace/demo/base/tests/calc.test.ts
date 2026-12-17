import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateRefund } from '../src/refunds/calc.ts';

test('a refund never exceeds what was paid', () => {
  assert.equal(calculateRefund({ id: 'A1', paid: 100 }, 250), 100);
});
