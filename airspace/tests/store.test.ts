import { beforeEach, describe, expect, it, vi } from 'vitest';

/** A small stand-in for Forge storage that honours create-only and conditional writes. */
const db = new Map<string, { repo: string; rev: number; doc: string }>();
const tick = () => new Promise((r) => setTimeout(r, 1));
vi.mock('@forge/kvs', () => ({
  Filter: class { rev?: number; and(_: string, rev: number) { this.rev = rev; return this; } },
  FilterConditions: { equalTo: (n: number) => n },
  kvs: {
    entity: () => ({
      get: async (k: string) => { await tick(); return db.get(k); },
      set: async (k: string, v: never, o: { keyPolicy?: string }) => {
        await tick();
        if (o.keyPolicy === 'FAIL_IF_EXISTS' && db.has(k)) throw new Error('exists');
        db.set(k, v);
      },
    }),
    transact: () => {
      let op: () => void;
      const tx = {
        set: (k: string, v: never, o: { conditions: { rev: number } }) => {
          op = () => { if (db.get(k)?.rev !== o.conditions.rev) throw new Error('condition'); db.set(k, v); };
          return tx;
        },
        execute: async () => { await tick(); op(); },
      };
      return tx;
    },
  },
}));
import { forgeStore } from '../src/store';

describe('store', () => {
  beforeEach(() => db.clear());

  it('loses no update when agents write at the same instant', async () => {
    const add = (name: string) =>
      forgeStore.update('a/b', (b) => ({ board: { ...b, agreements: [...b.agreements, { id: name } as never] }, result: name }));
    await Promise.all(['1', '2', '3', '4'].map(add));
    expect((await forgeStore.read('a/b')).agreements.map((a) => a.id).sort()).toEqual(['1', '2', '3', '4']);
  });
});
