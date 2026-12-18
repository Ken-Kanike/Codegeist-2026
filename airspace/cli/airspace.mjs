#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { checkChanges, toMarkdown } from './check.mjs';
import { describeRehearsal, rehearse } from './rehearse.mjs';
import { diffExports, exportsOf, isSource, reliesOnOf } from './scan.mjs';

const HELP = `Airspace scanner. Runs on your machine, sends nothing anywhere.

  airspace map <file...>       Contract names these files export and rely on. Use before file-plan.
  airspace diff --base <ref>   Contracts this branch really changed. Use before finish-plan.
  airspace check --base <ref>  For a pull request: which code still relies on what changed.
                               Fails when a file imports a name that is gone.
  airspace rehearse --base <ref> --branches <a,b,...> [--test "npm test"] [--json]
                               Really merges the branches in a throwaway copy and reports what
                               breaks only in the combination. Committed work only.

Reads TypeScript, JavaScript and Python. Declare api:, table: and event: contracts by hand.`;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'pipe'] });

function main([command, ...args]) {
  if (!['map', 'diff', 'check', 'rehearse'].includes(command)) return console.log(HELP);
  const root = git('rev-parse', '--show-toplevel').trim();
  const cwd = process.cwd();
  const exists = (file) => existsSync(path.join(root, file));
  const read = (file) => readFileSync(path.join(root, file), 'utf8');

  if (command === 'map') {
    const files = args.map((a) => path.relative(root, path.resolve(cwd, a)).split(path.sep).join('/'));
    const outside = files.find((f) => f.startsWith('..'));
    if (outside) throw new Error(`${outside} is outside this repository.`);
    const known = files.filter((f) => isSource(f) && exists(f));
    return print({
      files,
      exports: known.flatMap((f) => [...exportsOf(f, read(f))].map(([name, shape]) => ({ contract: `code:${f}#${name}`, shape }))),
      reliesOn: unique(known.flatMap((f) => reliesOnOf(f, read(f), exists, read))).join('\n'),
      skipped: files.filter((f) => !known.includes(f)),
    });
  }

  const base = args[args.indexOf('--base') + 1];
  if (!args.includes('--base') || !base || base.startsWith('-')) throw new Error(`Usage: airspace ${command} --base <ref>`);
  if (command === 'rehearse') {
    const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
    const branches = (option('--branches') ?? '').split(',').filter(Boolean);
    if (!branches.length) throw new Error('Usage: airspace rehearse --base <ref> --branches <a,b,...> [--test "npm test"]');
    const result = rehearse({ root, base, branches, test: option('--test'), log: (text) => console.error(`${text}...`) });
    console.log(args.includes('--json') ? JSON.stringify(result, null, 2) : describeRehearsal(result));
    if (!result.ok) process.exitCode = 1;
    return;
  }
  // Compare with the point where this branch started, so other people's merged work is not counted as ours.
  const start = git('merge-base', base, 'HEAD').trim();
  const tracked = git('-C', root, 'diff', '--name-only', '--no-renames', '-z', start).split('\0');
  const untracked = git('-C', root, 'ls-files', '--others', '--exclude-standard', '-z').split('\0');
  const files = unique([...tracked, ...untracked].filter(Boolean));
  const source = files.filter(isSource);
  const old = (file) => {
    try {
      return exportsOf(file, git('show', `${start}:${file}`));
    } catch {
      return undefined; // The file is new on this branch.
    }
  };
  const before = new Map(source.map((f) => [f, old(f)]));
  const isNew = (id) => before.has(id.slice(5, id.lastIndexOf('#'))) && !before.get(id.slice(5, id.lastIndexOf('#')));
  const changes = source.flatMap((f) => diffExports(f, before.get(f) ?? new Map(), exists(f) ? exportsOf(f, read(f)) : new Map()));
  if (command === 'check') {
    const tracked = unique([...git('-C', root, 'ls-files', '-z').split('\0'), ...files]).filter((f) => isSource(f) && exists(f));
    const report = checkChanges(changes, tracked, files, read, exists);
    const text = toMarkdown(report);
    console.log(text);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
    if (report.some((r) => r.broken.length)) process.exitCode = 1;
    return;
  }
  print({
    files,
    changes: changes.join('\n'),
    reliesOn: unique(source.filter(exists).flatMap((f) => reliesOnOf(f, read(f), exists, read)).filter((id) => !isNew(id))).join('\n'),
    skipped: files.filter((f) => !isSource(f)),
  });
}

const unique = (items) => [...new Set(items)].sort();
const print = (value) => console.log(JSON.stringify(value, null, 2));

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`airspace: ${String(error.stderr || error.message).trim()}`);
  process.exitCode = 1;
}
