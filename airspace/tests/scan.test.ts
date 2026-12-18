import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module
import { diffExports, exportsOf, reliesOnOf } from '../cli/scan.mjs';
// @ts-expect-error plain JavaScript module
import { checkChanges, toMarkdown } from '../cli/check.mjs';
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
  it('follows a name through index files to where it is defined', () => {
    const files: Record<string, string> = {
      'src/calc.ts': 'export function total(a: number): number { return a }',
      'src/index.ts': 'export { total as sum } from "./calc";',
      'src/all.ts': 'export * from "./index";',
    };
    const read = (f: string) => files[f]!;
    const ids = reliesOnOf('src/x.ts', 'import { sum } from "./all";', (f: string) => f in files, read);
    expect(ids).toEqual(['code:src/calc.ts#total']);
  });
});

describe('Python', () => {
  const shapes = (text: string) => Object.fromEntries(exportsOf('a.py', text));
  it('reads functions, classes and constants, and leaves out private names and values', () => {
    expect(shapes([
      'RATE: float = 0.2  # a comment (with a bracket',
      'async def refund(order: "Order", amount: int = 5, *, note: dict[str, int] = {"a": 1}) -> int:',
      '    """Text with def fake(x): inside."""',
      '    return 1',
      'def _secret(): pass',
      '@dataclass',
      'class Order(Base):',
      '    id: str',
      '    paid: int = 0',
      '    def __init__(self, id: str) -> None: ...',
      '    def total(self, tax=0) -> int:',
      '        inner: int = 1',
      '        return 1',
      '    def _hidden(self): ...',
    ].join('\n'))).toEqual({
      RATE: 'RATE: float',
      refund: 'refund(order: "Order", amount: int = ..., *, note: dict[str, int] = ...) -> int',
      Order: 'class Order(Base) { id: str; paid: int; __init__(id: str) -> None; total(tax = ...) -> int }',
    });
  });
  it('joins a signature spread over several lines', () => {
    expect(shapes('def f(\n    a: int,  # first\n    b: str,\n) -> None:\n    pass')).toEqual({ f: 'f(a: int, b: str) -> None' });
  });
  it('ignores a change in the body, and sees one in the signature', () => {
    const changed = (a: string, b: string) => diffExports('a.py', exportsOf('a.py', a), exportsOf('a.py', b));
    expect(changed('def f(a):\n    return 1', 'def f(a):\n    return 2')).toEqual([]);
    expect(changed('def f(a): ...', 'def f(a, b): ...')).toEqual(['code:a.py#f | signature | f(a) ==> f(a, b)']);
  });
  it('resolves relative, absolute and module imports, and follows __init__', () => {
    const files: Record<string, string> = {
      'app/__init__.py': '', 'app/refunds/__init__.py': 'from .calc import refund', 'app/refunds/calc.py': 'def refund(a): ...', 'app/util.py': 'X = 1',
    };
    const relies = (text: string) => reliesOnOf('app/report.py', text, (f: string) => f in files, (f: string) => files[f]!);
    expect(relies('import os\nfrom .refunds import (\n    refund as r,\n)')).toEqual(['code:app/refunds/calc.py#refund']);
    expect(relies('def f():\n    from app.refunds.calc import refund')).toEqual(['code:app/refunds/calc.py#refund']);
    expect(relies('from . import util')).toEqual(['code:app/util.py#*']);
    expect(relies('import app.util as u')).toEqual(['code:app/util.py#*']);
  });
});

describe('pull request check', () => {
  const files: Record<string, string> = {
    'calc.ts': 'export function total(a: string): void {}',
    'old.ts': 'import { gone } from "./calc";',
    'user.ts': 'import { total } from "./calc";',
    'fixed.ts': 'import { total } from "./calc";',
  };
  const check = (changes: string[]) => checkChanges(changes, Object.keys(files), ['calc.ts', 'fixed.ts'], (f: string) => files[f]!, (f: string) => f in files);
  it('fails only on a name that is gone, and points at untouched callers', () => {
    const report = check(['code:calc.ts#gone | remove | gone(): void ==>', 'code:calc.ts#total | signature | total(a: number): void ==> total(a: string): void']);
    expect(report).toMatchObject([{ broken: ['old.ts'], look: [] }, { broken: [], look: ['user.ts'] }]);
    expect(toMarkdown(report)).toContain('**Broken in:** `old.ts`');
  });
  it('stays quiet when only new things were added', () => {
    expect(toMarkdown(check(['code:calc.ts#x | add |  ==> x(): void']))).toMatch(/No shared/);
  });
});
