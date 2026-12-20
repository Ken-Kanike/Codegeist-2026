import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { STAGES, simulate } from '../site/simulation';

describe('the demo on the website', () => {
  it('refuses the broken promise, keeps the report waiting, then lands both in order', () => {
    const at = (stage: (typeof STAGES)[number]) => simulate('report', 'breaking', stage);
    expect(at('undecided')).toMatchObject({ conflict: true, plans: ['caution', 'hold'] });
    expect(at('accepted').steps.map((s) => s.workItem)).toEqual(['SAMPLE-12', 'SAMPLE-14']);
    const refused = at('refused');
    expect(refused.check).toMatchObject({ landed: false, items: [{ result: 'broken', shapes: { agreed: refused.change.after } }] });
    expect(refused.waiting).toMatchObject({ landed: false, items: [{ result: 'waiting' }] });
    expect(at('changed')).toMatchObject({ check: { landed: true, verified: true }, plans: ['clear', 'landed'] });
    expect(at('landed')).toMatchObject({ check: { landed: true, verified: true }, plans: ['landed', 'landed'], steps: [] });
  });

  it('holds nothing when the plans do not clash', () => {
    for (const [reader, writer, verdict] of [['report', 'optional', 'caution'], ['invoice', 'breaking', 'clear'], ['invoice', 'optional', 'clear']] as const) {
      expect(simulate(reader, writer, 'undecided')).toMatchObject({ conflict: false, plans: [verdict, verdict] });
    }
  });

  it('is built from the current rules. If this fails, run node site/build-demo.mjs', () => {
    const built = runInNewContext(`${readFileSync('site/rules.js', 'utf8')};AirspaceDemo`) as { simulate: typeof simulate };
    for (const reader of ['report', 'invoice']) for (const writer of ['breaking', 'optional']) for (const stage of STAGES) {
      expect(JSON.stringify(built.simulate(reader, writer, stage))).toBe(JSON.stringify(simulate(reader, writer, stage)));
    }
  });
});
