/**
 * Proves the problem and the fix with real git merges and real tests. No AI, no network.
 *
 *   Without Airspace: both branches pass alone, git merges them cleanly, the merged code fails.
 *   With Airspace:    PAY-14 builds against the agreed shape, and the merged code passes.
 *
 * The two branches are written by hand. This shows the mechanism, not how often it happens.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const work = path.join(here, '.work');
const scanner = path.join(here, '..', 'cli', 'airspace.mjs');

const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=Demo', '-c', 'user.email=demo@example.invalid', '-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', ...args], {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
const copy = (from, dir) => cpSync(path.join(here, from), dir, { recursive: true });
// NODE_TEST_CONTEXT would make a nested run report to its parent instead of failing.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
const testsPass = (dir) =>
  spawnSync(process.execPath, ['--test', 'tests/*.test.ts'], { cwd: dir, env, encoding: 'utf8' }).status === 0;

function scenario(name, pay14Layers) {
  const dir = path.join(work, name);
  mkdirSync(dir, { recursive: true });
  git(dir, 'init', '-q', '-b', 'main');
  copy('base', dir);
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', 'base');

  const branch = (key, layers) => {
    git(dir, 'switch', '-qc', key, 'main');
    layers.forEach((l) => copy(l, dir));
    git(dir, 'add', '-A');
    git(dir, 'commit', '-qm', key);
    const scan = JSON.parse(execFileSync(process.execPath, [scanner, 'diff', '--base', 'main'], { cwd: dir, encoding: 'utf8' }));
    return { passesAlone: testsPass(dir), scan };
  };
  const pay12 = branch('PAY-12', ['pay-12']);
  const pay14 = branch('PAY-14', pay14Layers);
  git(dir, 'switch', '-qc', 'merged', 'PAY-12');
  let mergesCleanly = true;
  try {
    git(dir, 'merge', '-q', '--no-edit', 'PAY-14');
  } catch {
    mergesCleanly = false;
  }
  return { pay12, pay14, mergesCleanly, mergedPasses: mergesCleanly && testsPass(dir) };
}

rmSync(work, { recursive: true, force: true });
const blind = scenario('without-airspace', ['pay-14-blind']);
const agreed = scenario('with-airspace', ['pay-14-blind', 'pay-14-agreed']);

const row = (label, r) => ({
  '': label,
  'PAY-12 alone': r.pay12.passesAlone ? 'pass' : 'FAIL',
  'PAY-14 alone': r.pay14.passesAlone ? 'pass' : 'FAIL',
  'git merge': r.mergesCleanly ? 'clean' : 'CONFLICT',
  'merged tests': r.mergedPasses ? 'pass' : 'FAIL',
});
console.table([row('Without Airspace', blind), row('With Airspace', agreed)]);
console.log('PAY-12 changes:\n' + blind.pay12.scan.changes);
console.log('\nPAY-14 relies on:\n' + blind.pay14.scan.reliesOn);

const ok =
  blind.pay12.passesAlone && blind.pay14.passesAlone && blind.mergesCleanly && !blind.mergedPasses &&
  agreed.pay12.passesAlone && agreed.mergesCleanly && agreed.mergedPasses;
console.log(ok ? '\nProof holds.' : '\nProof FAILED: the results above are not what the demo claims.');
process.exitCode = ok ? 0 : 1;
