import { describe, expect, it } from 'vitest';
import { cleanText, normalizeContract, normalizeRepo, normalizeWorkItem, parseChanges, parseFiles, sameShape } from '../src/core/contracts';

describe('contract names', () => {
  it.each([
    ['code:./src//calc.ts#total', 'code:src/calc.ts#total'],
    ['code:src\\calc.ts#total', 'code:src/calc.ts#total'],
    ['api:post /refunds/:id/', 'api:POST /refunds/{}'],
    ['api:POST /refunds/{refundId}', 'api:POST /refunds/{}'],
    ['table:Refunds.Amount', 'table:refunds.amount'],
  ])('%s becomes %s', (raw, expected) => expect(normalizeContract(raw)).toBe(expected));

  it.each(['total', 'code:src/calc.ts', 'api:/refunds', 'file:x', ''])('rejects "%s"', (raw) =>
    expect(() => normalizeContract(raw)).toThrow());
});

describe('input', () => {
  it('reads a change whose types contain arrows and pipes', () => {
    const [c] = parseChanges('code:a.ts#f | signature | f(cb: () => void): string | null ==> f(): number', 1);
    expect(c).toMatchObject({ before: 'f(cb: () => void): string | null', after: 'f(): number' });
  });
  it('rejects an unknown change kind', () => expect(() => parseChanges('code:a.ts#f | explode', 1)).toThrow(/change kind/));
  it('removes hidden and control characters', () => expect(cleanText('a\u200bb\u202ec\nd')).toBe('a b c d'));
  it('caps the number of files', () =>
    expect(() => parseFiles(Array.from({ length: 201 }, (_, i) => `f${i}`).join('\n'))).toThrow(/limit/));
  it('checks repository and work item names', () => {
    expect(normalizeRepo('Acme/Payments.git')).toBe('acme/payments');
    expect(() => normalizeRepo('a b')).toThrow();
    expect(normalizeWorkItem('pay-12')).toBe('PAY-12');
    expect(() => normalizeWorkItem('PAY-12 OR 1=1')).toThrow();
  });
  it('compares shapes by meaning, not spacing', () => {
    expect(sameShape('f(a: number,b?: string):void;', 'f( a: number, b?: string ): void')).toBe(true);
    expect(sameShape('f(a: number): void', 'f(a: string): void')).toBe(false);
  });
});
