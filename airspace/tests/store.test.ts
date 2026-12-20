import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('@forge/kvs', () => import('./kvs-stand-in'));
import { emptyBoard, filePlan } from '../src/core/engine';
import { forgeStore } from '../src/store';
import { db } from './kvs-stand-in';

describe('store', () => {
  beforeEach(() => db.clear());

  it('loses no update when agents write at the same instant', async () => {
    const add = (name: string) =>
      forgeStore.update('a/b', (b) => ({ board: { ...b, agreements: [...b.agreements, { id: name } as never] }, result: name }));
    await Promise.all(['1', '2', '3', '4'].map(add));
    expect((await forgeStore.read('a/b')).agreements.map((a) => a.id).sort()).toEqual(['1', '2', '3', '4']);
  });

  it('says so when a board is too big to store, and keeps the old one', async () => {
    const note = (length: number) => forgeStore.update('a/big', (b) => ({ board: { ...b, agreements: [{ id: 'x', note: 'é'.repeat(length) } as never] }, result: null }));
    await note(1000);
    await expect(note(120_000)).rejects.toThrow(/board of this repository is full/);
    expect((await forgeStore.read('a/big')).agreements[0]?.note).toHaveLength(1000);
  });

  it('lists live repositories from every page, latest first, and leaves out expired ones', async () => {
    const save = (repo: string, at: number) =>
      forgeStore.update(repo, () => ({ board: filePlan(emptyBoard(repo), { workItem: 'A-1', summary: '', ownerId: 'x', files: ['a'], changes: [], reliesOn: [] }, at).board, result: null }));
    const now = Date.now();
    await Promise.all(Array.from({ length: 60 }, (_, i) => save(`old/${i}`, now - 9 * 3_600_000)));
    await save('a/quiet', now - 2000);
    await save('z/busy', now - 1000);
    expect(await forgeStore.list()).toEqual(['z/busy', 'a/quiet']);
  });
});
