/** Stands in for Forge storage in tests. Honours create-only and conditional writes, and pages its lists. */
interface Row { repo: string; rev: number; doc: string }
export const db = new Map<string, Row>();
const tick = () => new Promise((r) => setTimeout(r, 1));

export class Filter {
  rev?: number;
  and(_: string, rev: number) { this.rev = rev; return this; }
}
export const FilterConditions = { equalTo: (n: number) => n };

const query = (size = 50, from = 0) => ({
  index: () => query(size, from),
  limit: (n: number) => query(n, from),
  cursor: (c: string) => query(size, Number(c)),
  getMany: async () => {
    await tick();
    const all = [...db.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
    const results = all.slice(from, from + size).map(([key, value]) => ({ key, value }));
    return from + size < all.length ? { results, nextCursor: String(from + size) } : { results };
  },
});

export const kvs = {
  entity: () => ({
    get: async (k: string) => { await tick(); return db.get(k); },
    set: async (k: string, v: Row, o: { keyPolicy?: string }) => {
      await tick();
      if (o.keyPolicy === 'FAIL_IF_EXISTS' && db.has(k)) throw new Error('exists');
      db.set(k, v);
    },
    query: () => query(),
  }),
  transact: () => {
    let op: () => void;
    const tx = {
      set: (k: string, v: Row, o: { conditions: { rev: number } }) => {
        op = () => { if (db.get(k)?.rev !== o.conditions.rev) throw new Error('condition'); db.set(k, v); };
        return tx;
      },
      execute: async () => { await tick(); op(); },
    };
    return tx;
  },
};
