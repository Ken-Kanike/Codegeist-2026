import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module
import { describeRehearsal, rehearse } from '../cli/rehearse.mjs';

/** A real repository with real branches. */
let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const branch = (name: string, change: () => void) => {
  git('switch', '-qc', name, 'main');
  change();
  git('add', '-A');
  git('commit', '-qm', name);
};
const layer = (name: string) => cpSync(path.join('demo', name), root, { recursive: true });
const write = (file: string, text: string) => {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text);
};

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), 'airspace-test-'));
  git('init', '-q', '-b', 'main');
  layer('base');
  write('app/calc.py', 'def total(a):\n    return a\n');
  git('add', '-A');
  git('commit', '-qm', 'base');
  branch('change', () => layer('pay-12'));
  branch('blind', () => layer('pay-14-blind'));
  branch('agreed', () => { layer('pay-14-blind'); layer('pay-14-agreed'); });
  branch('same-line', () => write('src/refunds/calc.ts', 'export const other = 1;\n'));
  branch('py-rename', () => write('app/calc.py', 'def grand_total(a):\n    return a\n'));
  branch('py-user', () => write('app/report.py', 'from .calc import total\n'));
}, 30_000);
afterAll(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));

const run = (branches: string[], test?: string) => rehearse({ root, base: 'main', branches, test });

describe('merge rehearsal', () => {
  it('finds a break that git merges without a conflict, and proves it with the tests', () => {
    const result = run(['change', 'blind'], 'node --test "tests/*.test.ts"');
    expect(result).toMatchObject({ ok: false, conflicts: [], merged: ['change', 'blind'], tests: { merged: false, alone: { change: true, blind: true } } });
    expect(result.clashes[0]).toMatchObject({ branch: 'blind', with: ['change'], problem: expect.stringContaining('src/reports/refunds.ts') });
    expect(describeRehearsal(result)).toContain('Do not merge these together yet.');
  }, 60_000);
  it('passes when the second branch was built against the agreed shape', () => {
    expect(run(['change', 'agreed'], 'node --test "tests/*.test.ts"')).toMatchObject({ ok: true, clashes: [], tests: { merged: true } });
  }, 60_000);
  it('reports a normal git conflict and goes on', () => {
    expect(run(['change', 'same-line', 'py-user'])).toMatchObject({ ok: false, merged: ['change', 'py-user'], conflicts: [{ branch: 'same-line', files: ['src/refunds/calc.ts'] }] });
  }, 60_000);
  it('finds a Python import of a name that another branch renamed', () => {
    expect(run(['py-rename', 'py-user']).clashes).toEqual([{ branch: 'py-user', with: ['py-rename'], problem: 'app/report.py: imports "total" from app/calc.py, which does not have it' }]);
  }, 60_000);
  it('leaves the repository as it was', () => {
    expect(git('worktree', 'list').trim().split('\n')).toHaveLength(1);
    expect(git('status', '--porcelain')).toBe('');
    expect(() => run(['--force'])).toThrow(/not a branch name/);
  });
});
