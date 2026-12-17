import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalRefunded } from '../src/reports/refunds.ts';

test('the report adds up refunds', () => {
  const requests = [
    { order: { id: 'A1', paid: 100 }, amount: 40 },
    { order: { id: 'A2', paid: 50 }, amount: 80 },
  ];
  assert.equal(totalRefunded(requests), 90);
});
