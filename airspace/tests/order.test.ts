import { describe, expect, it } from 'vitest';
import { parseChanges, parseReliesOn } from '../src/core/contracts';
import { assess, decideAgreement, emptyBoard, filePlan, finishPlan, getPlan, proposeAgreement } from '../src/core/engine';
import { landingOrder } from '../src/core/order';
import { Board } from '../src/core/types';

const A = 'code:a.ts#a';
const B = 'code:b.ts#b';
const breaking = (id: string) => `${id} | signature | f(x: number): void ==> f(x: string): void`;
const harmless = (id: string) => `${id} | signature | f(x: number): void ==> f(x: number, y?: string): void`;
const file = (board: Board, workItem: string, now: number, changes = '', reliesOn = '') =>
  filePlan(board, { workItem, summary: '', ownerId: 'me', files: [], changes: parseChanges(changes, now), reliesOn: parseReliesOn(reliesOn, now) }, now).board;
const steps = (board: Board) => landingOrder(board, 50).steps.map((s) => `${s.step} ${s.workItem}${s.after.length ? ` after ${s.after}` : ''}`);

describe('landing order', () => {
  it('lets unrelated work land in any order', () => {
    expect(steps(file(file(emptyBoard('r'), 'A-1', 1, breaking(A)), 'A-2', 2, breaking(B)))).toEqual(['1 A-1', '1 A-2']);
  });
  it('puts the change last while nothing is agreed, and first once it is', () => {
    let board = file(file(file(emptyBoard('r'), 'A-1', 1, '', A), 'A-3', 2, '', A), 'A-2', 3, breaking(A));
    expect(steps(board)).toEqual(['1 A-1', '1 A-3', '2 A-2 after A-1,A-3']);
    board = proposeAgreement(board, { id: 'x', workItem: 'A-2', ownerId: 'me', contract: A, shape: 'f(x: string): void', note: '' }, 4).board;
    board = decideAgreement(board, { id: 'x', accept: true, decidedBy: 'p' }, 5).board;
    expect(steps(board)).toEqual(['1 A-2', '2 A-1 after A-2', '2 A-3 after A-2']);
  });
  it('follows a chain of new things', () => {
    const board = file(file(file(emptyBoard('r'), 'A-3', 1, '', B), 'A-2', 2, `${B} | add | b(): void`, A), 'A-1', 3, `${A} | add | a(): void`);
    expect(steps(board)).toEqual(['1 A-1', '2 A-2 after A-1', '3 A-3 after A-2']);
  });
  it('names the work that waits in a circle, and not the work behind it', () => {
    let board = file(emptyBoard('r'), 'A-1', 1, `${A} | add | a(): void`, B);
    board = file(board, 'A-2', 2, `${B} | add | b(): void\ncode:c.ts#c | add | c(): void`, A);
    board = file(board, 'A-3', 3, '', 'code:c.ts#c');
    expect(landingOrder(board, 50)).toEqual({ steps: [], circular: ['A-1', 'A-2'], undecided: [] });
  });
  it('names work that waits for a person', () => {
    const board = file(file(emptyBoard('r'), 'A-1', 1, '', A), 'A-2', 3, breaking(A));
    expect(landingOrder(board, 50).undecided).toEqual([]);
    const open = proposeAgreement(board, { id: 'x', workItem: 'A-2', ownerId: 'me', contract: A, shape: 'f(x: string): void', note: '' }, 4).board;
    expect(landingOrder(open, 50).undecided).toEqual(['A-1']);
  });
});

describe('a change that breaks nobody', () => {
  const board = file(file(emptyBoard('r'), 'A-1', 1, '', A), 'A-2', 2, harmless(A));
  it('gets a caution instead of a hold, and no place in the queue', () => {
    expect(assess(board, getPlan(board, 'A-2'), 5)).toMatchObject({ verdict: 'caution', findings: [{ type: 'breaks-other' }] });
    expect(steps(board)).toEqual(['1 A-1', '1 A-2']);
  });
  it('does not land on a promise alone', () => {
    expect(finishPlan(board, { workItem: 'A-2', ownerId: 'me' }, 6).report).toMatchObject({ landed: false, verified: false, items: [{ result: 'missing', blocking: true }] });
  });
  it('does not land when the code turns out to break callers after all', () => {
    const done = finishPlan(board, { workItem: 'A-2', ownerId: 'me', actual: parseChanges(breaking(A), 6) }, 6);
    expect(done.report).toMatchObject({ landed: false, assessment: { verdict: 'hold' } });
    expect(finishPlan(board, { workItem: 'A-2', ownerId: 'me', actual: parseChanges(harmless(A), 6) }, 6).report.landed).toBe(true);
  });
});
