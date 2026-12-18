import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import ts from 'typescript';
import { brokenImports, isSource } from './scan.mjs';

/**
 * Really merges branches in a throwaway copy, before anyone merges them for real.
 * Reports what is wrong only in the combination: each branch is fine alone, together they are not.
 * Your branches and your folder are not touched.
 */
export function rehearse({ root, base, branches, test, log = () => {} }) {
  for (const name of [base, ...branches]) if (!name || name.startsWith('-')) throw new Error(`"${name}" is not a branch name.`);
  const git = (dir, ...args) =>
    execFileSync('git', ['-c', 'user.name=Airspace', '-c', 'user.email=rehearsal@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], {
      cwd: dir, encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'pipe'],
    });
  const commits = new Map([base, ...branches].map((name) => [name, git(root, 'rev-parse', '--verify', `${name}^{commit}`).trim()]));
  const holder = mkdtempSync(path.join(realpathSync.native(tmpdir()), 'airspace-rehearsal-'));
  const copy = path.join(holder, 'copy');
  const passes = () => spawnSync(test, { cwd: copy, shell: true, encoding: 'utf8', env: withoutTestContext(), stdio: ['ignore', 'pipe', 'pipe'] });
  const result = { base, branches, merged: [], conflicts: [], clashes: [], tests: undefined };
  try {
    git(root, 'worktree', 'add', '-q', '--detach', copy, commits.get(base));
    const files = () => git(copy, 'ls-files', '-z').split('\0').filter((f) => f && isSource(f) && existsSync(path.join(copy, f)));

    const alone = new Set(problems(copy, files()));
    for (const name of branches) {
      log(`Reading ${name} alone`);
      git(copy, 'checkout', '-q', '--detach', commits.get(name));
      for (const p of problems(copy, files())) alone.add(p);
    }

    git(copy, 'checkout', '-q', '--detach', commits.get(base));
    const seen = new Set();
    for (const name of branches) {
      log(`Merging ${name}`);
      try {
        git(copy, 'merge', '-q', '--no-edit', commits.get(name));
      } catch {
        const conflicted = git(copy, 'diff', '--name-only', '--diff-filter=U', '-z').split('\0').filter(Boolean);
        if (!conflicted.length) throw new Error(`git could not merge ${name}.`);
        result.conflicts.push({ branch: name, with: [...result.merged], files: conflicted });
        git(copy, 'merge', '--abort');
        continue;
      }
      for (const problem of problems(copy, files())) {
        if (alone.has(problem) || seen.has(problem)) continue;
        seen.add(problem);
        result.clashes.push({ branch: name, with: [...result.merged], problem });
      }
      result.merged.push(name);
    }

    if (test) {
      log('Running the tests on the merged code');
      const together = passes();
      result.tests = { command: test, merged: together.status === 0, output: together.status === 0 ? '' : `${together.stdout}${together.stderr}`.slice(-3000) };
      if (!result.tests.merged) {
        result.tests.alone = {};
        for (const name of branches) {
          log(`Running the tests on ${name} alone`);
          git(copy, 'checkout', '-q', '--force', '--detach', commits.get(name));
          result.tests.alone[name] = passes().status === 0;
        }
      }
    }
  } finally {
    try { git(root, 'worktree', 'remove', '--force', copy); } catch { /* Windows may still hold a file. Cleaned up below. */ }
    rmSync(holder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    try { git(root, 'worktree', 'prune'); } catch { /* Only housekeeping. */ }
  }
  result.ok = !result.conflicts.length && !result.clashes.length && result.tests?.merged !== false;
  return result;
}

// NODE_TEST_CONTEXT would make a nested test run report to its parent instead of failing.
const withoutTestContext = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));

/** Type errors and imports of names that do not exist. No line numbers, because those move in a merge. */
function problems(dir, files) {
  const read = (f) => readFileSync(path.join(dir, f), 'utf8');
  const found = files.filter((f) => !/\.[cm]?tsx?$/.test(f)).flatMap((f) => brokenImports(f, read(f), (x) => existsSync(path.join(dir, x)), read));
  const typed = files.filter((f) => /\.[cm]?tsx?$/.test(f)).map((f) => path.join(dir, f));
  if (!typed.length) return found;
  const config = path.join(dir, 'tsconfig.json');
  const parsed = existsSync(config)
    ? ts.getParsedCommandLineOfConfigFile(config, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} })?.options
    : undefined;
  const options = {
    ...(parsed ?? { strict: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true }),
    noEmit: true, skipLibCheck: true, incremental: false, composite: false,
  };
  const program = ts.createProgram(typed, options);
  for (const d of [...program.getSyntacticDiagnostics(), ...program.getSemanticDiagnostics()]) {
    if (!d.file) continue;
    const file = path.relative(dir, d.file.fileName).split(path.sep).join('/');
    if (!file.startsWith('..')) found.push(`${file}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ').replace(/\s+/g, ' ')} (TS${d.code})`);
  }
  return found;
}

export function describeRehearsal(r) {
  const lines = [`Rehearsal of ${r.branches.join(' + ')} on ${r.base}`, ''];
  for (const c of r.conflicts) lines.push(`CONFLICT  ${c.branch}${c.with.length ? ` with ${c.with.join(', ')}` : ''}: ${c.files.join(', ')}`);
  for (const c of r.clashes) lines.push(`CLASH     when ${c.branch} joins ${c.with.join(', ') || r.base}: ${c.problem}`);
  if (r.tests) {
    lines.push(`TESTS     ${r.tests.merged ? 'pass' : 'FAIL'} on the merged code (${r.tests.command})`);
    for (const [name, ok] of Object.entries(r.tests.alone ?? {})) lines.push(`          ${ok ? 'pass' : 'fail'} on ${name} alone`);
    if (r.tests.output) lines.push('', r.tests.output.trim());
  }
  lines.push('', r.ok ? `No problem found.${r.tests ? '' : ' Tests were not run. Add --test "npm test" to run them.'}` : 'Do not merge these together yet.');
  return lines.join('\n');
}
