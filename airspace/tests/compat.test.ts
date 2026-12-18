import { describe, expect, it } from 'vitest';
import { sameForCallers, staysCompatible } from '../src/core/compat';

const ts = (a: string, b: string) => staysCompatible('code:src/a.ts#f', a, b);
const py = (a: string, b: string) => staysCompatible('code:src/a.py#f', a, b);

describe('compatible changes', () => {
  it.each([
    ['a new optional parameter', 'f(a: number): void', 'f(a: number, b?: string): void'],
    ['a rest parameter', 'f(a: number): void', 'f(a: number, ...b: string[]): void'],
    ['a wider input', 'f(a: number): void', 'f(a: string | number): void'],
    ['a narrower result', 'f(a: number): string | undefined', 'f(a: number): string'],
    ['an input that became optional', 'f(a: number): void', 'f(a?: number): void'],
    ['another name, since calls use positions', 'f(a: number): void', 'f(b: number): void'],
    ['functions and objects as types', 'f(cb: (x: A) => void, o: { a: B, c: D }): Map<A, B>', 'f(cb: (x: A) => void, o: { a: B, c: D }, n?: number): Map<A, B>'],
    ['a new optional field', 'interface O { a: string; }', 'interface O { a: string; b?: number; }'],
  ])('%s', (_, a, b) => expect(ts(a, b)).toBe(true));
});

describe('breaking changes', () => {
  it.each([
    ['a new required parameter', 'f(a: number): void', 'f(a: number, b: string): void'],
    ['a removed parameter', 'f(a: number, b: string): void', 'f(a: number): void'],
    ['another type', 'f(a: number): void', 'f(a: Options): void'],
    ['a narrower input', 'f(a: string | number): void', 'f(a: number): void'],
    ['a wider result', 'f(a: number): string', 'f(a: number): string | undefined'],
    ['a result that became a promise', 'f(a: number): string', 'f(a: number): Promise<string>'],
    ['another order', 'f(a: A, b: B): void', 'f(b: B, a: A): void'],
    ['an optional parameter that became required', 'f(a?: number): void', 'f(a: number): void'],
    ['a new required field', 'interface O { a: string; }', 'interface O { a: string; b: number; }'],
    ['a removed type annotation', 'f(a: number): string', 'f(a: number)'],
    ['a shape it cannot read', 'f({ a, b }): void', 'f({ a }): void'],
    ['an unfinished shape', 'f(a: number): void', 'f(a: number, b?: ('],
    ['another name when there are no types to compare', 'f(a)', 'f(options)'],
    ['a missing shape', '', 'f(a: number): void'],
  ])('%s', (_, a, b) => expect(ts(a, b)).toBe(false));
});

describe('Python', () => {
  it('accepts a new parameter with a default', () => expect(py('f(a: int) -> int', 'f(a: int, *, tax: float = ...) -> int')).toBe(true));
  it('refuses another name, since calls may use names', () => expect(py('f(a: int) -> int', 'f(b: int) -> int')).toBe(false));
  it('refuses a new parameter without a default', () => expect(py('f(a: int)', 'f(a: int, tax: float)')).toBe(false));
});

describe('the same for callers', () => {
  const same = (a: string, b: string) => sameForCallers('code:src/a.ts#f', a, b);
  it('ignores how the function unpacks a value', () => {
    expect(same('f(o: Order, options: RefundOptions): number', 'f(o: Order, { amount, reason }: RefundOptions): number')).toBe(true);
  });
  it('still sees an extra optional parameter, another type, and a missing shape', () => {
    expect(same('f(a: A): void', 'f(a: A, b?: B): void')).toBe(false);
    expect(same('f({ a }: A): void', 'f({ a }: B): void')).toBe(false);
    expect(same('f(a: A): void', '')).toBe(false);
  });
});
