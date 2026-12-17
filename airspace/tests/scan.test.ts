import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module
import { diffExports, exportsOf, reliesOnOf } from '../cli/scan.mjs';
import { parseChanges } from '../src/core/contracts';

const diff = (a: string, b: string): string[] => diffExports('a.ts', exportsOf('a.ts', a), exportsOf('a.ts', b));

describe('scanner', () => {
  it('prints signatures, and leaves out values and private names', () => {
    const found = exportsOf('a.ts', 'export function f(a: number, b = 2): string { return "" }\nexport const g = async (x?: Y): Promise<void> => {};\nfunction secret() {}');
    expect([...found]).toEqual([['f', 'f(a: number, b?): string'], ['g', 'g(x?: Y): Promise<void>']]);
  });
  it('ignores a change inside a function body', () => {
    expect(diff('export function f(): number { return 1 }', 'export function f(): number { return 2 }')).toEqual([]);
  });
  it('sees signature, remove, add and rename', () => {
    expect(diff('export function f(a: number): void {}', 'export function f(a: string): void {}')[0]).toContain('| signature |');
    expect(diff('export function f(a: number): void {}', '')[0]).toContain('| remove |');
    expect(diff('', 'export function f(a: number): void {}')[0]).toContain('| add |');
    expect(diff('export function f(a: number): void {}', 'export function g(a: number): void {}')).toEqual([
      'code:a.ts#f | rename | f(a: number): void ==> g(a: number): void',
    ]);
  });
  it('prints lines that the engine can read', () => {
    const text = diff('export function f(cb: () => void): A | B {}', '').join('\n');
    expect(parseChanges(text, 1)[0]).toMatchObject({ kind: 'remove', before: 'f(cb: () => void): A | B' });
  });
  it('resolves relative imports and ignores packages', () => {
    const files = ['src/calc.ts', 'src/util/index.ts'];
    const ids = reliesOnOf('src/r/x.ts', 'import fs from "fs"; import { a as b } from "../calc.js"; import * as u from "../util";', (f: string) => files.includes(f));
    expect(ids).toEqual(['code:src/calc.ts#a', 'code:src/util/index.ts#*']);
  });
});
