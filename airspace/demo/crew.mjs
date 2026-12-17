/**
 * The crew: real AI agents, each with its own task, its own copy of the code and no view of the others.
 *
 *   node demo/crew.mjs start <folder> --with       both agents can use Airspace
 *   node demo/crew.mjs start <folder> --without    the same tasks, no Airspace
 *   node demo/crew.mjs finish <folder>             after a person has decided: continue, merge, test
 *
 * Use a new folder outside this repository for every run. Inside it, agents would read our project rules.
 * The result is whatever happens. It is saved in <folder>/result.json, good or bad.
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.join(here, '..');
const MCP_URL = 'https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1';
const MODEL = process.env.CREW_MODEL ?? 'sonnet';
const MAX_ROUNDS = 3;

// Work item keys must exist on the Jira site you are signed in to.
const WORKERS = [
  {
    key: process.env.CREW_REPORT_KEY ?? 'PLAT-1',
    task: 'Add `totalRefunded(requests)` in `src/reports/refunds.ts`. It must add up refunds using `calculateRefund`. Add a test.',
  },
  {
    key: process.env.CREW_REFUND_KEY ?? 'PLAT-2',
    task: 'Support partial refunds. `calculateRefund` must take an options object with amount and reason, and reject an empty reason. Update its tests.',
  },
];

const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=Crew', '-c', 'user.email=crew@example.invalid', '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', '-c', 'commit.gpgsign=false', ...args], {
    cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
const testsPass = (dir) => spawnSync(process.execPath, ['--test', 'tests/*.test.ts'], { cwd: dir, encoding: 'utf8' }).status === 0;
const treeOf = (run, worker) => path.join(run, worker.key);
const save = (run, name, value) => writeFileSync(path.join(run, name), JSON.stringify(value, null, 2));
const load = (run) => JSON.parse(readFileSync(path.join(run, 'state.json'), 'utf8'));

/** Runs one headless Claude Code session to its end and reads what it did with Airspace from its own log. */
function work(run, state, worker, prompt, round) {
  const servers = state.airspace ? { airspace: { type: 'http', url: MCP_URL } } : {};
  const tests = ['npm test', 'npm test *', 'node --test *', 'git status *', 'git diff *', 'git log *'];
  const allowed = [
    'Read', 'Edit', 'Write', 'Glob', 'Grep',
    ...tests.flatMap((c) => [`Bash(${c})`, `PowerShell(${c})`]),
    ...(state.airspace ? ['mcp__airspace', 'Skill', 'Bash(node ../airspace.mjs *)', 'PowerShell(node ../airspace.mjs *)'] : []),
  ];
  const args = [
    '-p', '--model', MODEL, '--output-format', 'stream-json', '--verbose',
    '--setting-sources', 'project', '--strict-mcp-config', '--mcp-config', JSON.stringify({ mcpServers: servers }),
    '--permission-prompts', 'none', '--allowedTools', allowed.join(','),
    ...(state.sessions[worker.key] ? ['--resume', state.sessions[worker.key]] : []),
  ];
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const child = spawn('claude', args, { cwd: treeOf(run, worker), stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', () => {
      writeFileSync(path.join(run, `${worker.key}-round${round}.jsonl`), out);
      const events = out.split('\n').filter(Boolean).map((line) => JSON.parse(line));
      const end = events.findLast((e) => e.type === 'result');
      if (!end) return reject(new Error(`${worker.key} ended without a result. ${err.slice(0, 300)}`));
      state.sessions[worker.key] = end.session_id;
      const calls = airspaceCalls(events);
      resolve({
        worker: worker.key, round, seconds: Math.round((Date.now() - started) / 1000), models: Object.keys(end.modelUsage ?? {}),
        ok: !end.is_error, airspace: calls, denied: (end.permission_denials ?? []).map((d) => d.tool_input?.command ?? d.tool_name), said: end.result,
      });
    });
    child.stdin.end(prompt);
  });
}

function airspaceCalls(events) {
  const blocks = events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));
  const results = new Map(blocks.filter((b) => b.type === 'tool_result').map((b) => [b.tool_use_id, b.content]));
  return blocks.filter((b) => b.type === 'tool_use' && b.name.startsWith('mcp__airspace__')).map((b) => {
    const content = results.get(b.id);
    const text = Array.isArray(content) ? content.map((c) => c.text ?? '').join('') : String(content ?? '');
    let reply;
    try { reply = JSON.parse(text); } catch { reply = { error: text.slice(0, 300) }; }
    const tool = b.name.replace('mcp__airspace__', '').replace(/_\w+$/, '');
    return { tool, verdict: reply.verdict ?? reply.assessment?.verdict, landed: reply.landed, verified: reply.verified, items: reply.items, error: reply.error };
  });
}

const hasLanded = (state, worker) => state.rounds.some((r) => r.worker === worker.key && r.airspace.some((c) => c.landed === true));

function setUp(run, airspace) {
  if (existsSync(run)) throw new Error(`${run} already exists. Use a new folder for every run.`);
  if (!path.relative(path.join(app, '..'), run).startsWith('..')) throw new Error('Use a folder outside this repository.');
  const main = path.join(run, 'main');
  mkdirSync(main, { recursive: true });
  cpSync(path.join(here, 'base'), main, { recursive: true });
  git(main, 'init', '-q', '-b', 'main');
  // Instructions for the agents are not part of the project, so they stay out of every commit.
  writeFileSync(path.join(main, '.git', 'info', 'exclude'), '.claude/\nCLAUDE.md\n');
  git(main, 'add', '-A');
  git(main, 'commit', '-qm', 'base');
  for (const worker of WORKERS) {
    const tree = treeOf(run, worker);
    git(main, 'worktree', 'add', '-q', '-b', worker.key, tree);
    if (!airspace) continue;
    cpSync(path.join(app, 'skills'), path.join(tree, '.claude', 'skills'), { recursive: true });
    writeFileSync(path.join(tree, 'CLAUDE.md'), [
      'Other agents work in this repository at the same time. Follow the skill `avoid-broken-contracts` for every coding task.',
      `- Repository name for Airspace: \`crew/${path.basename(run)}\``,
      '- Airspace scanner: `node ../airspace.mjs`. The main branch is `main`.',
      '- On hold: propose an agreement, then stop and report. A person will tell you when it is decided.', '',
    ].join('\n'));
  }
  if (airspace) writeFileSync(path.join(run, 'airspace.mjs'), `import ${JSON.stringify(pathToFileURL(path.join(app, 'cli', 'airspace.mjs')).href)};\n`);
}

async function start(run, airspace) {
  setUp(run, airspace);
  const state = { airspace, repo: `crew/${path.basename(run)}`, model: MODEL, startedAt: new Date().toISOString(), sessions: {}, rounds: [] };
  const prompt = (w) => `Jira work item ${w.key}: ${w.task}\n\nWork only in this folder. Run the tests with \`npm test\`. Do not commit.`;
  state.rounds.push(...(await Promise.all(WORKERS.map((w) => work(run, state, w, prompt(w), 1)))));
  save(run, 'state.json', state);
  report(state);
  if (!airspace) return merge(run, state);
  console.log(`\nOpen the Airspace page in Jira, choose ${state.repo} and decide any open agreement. Then run: finish`);
}

async function finish(run) {
  const state = load(run);
  if (existsSync(path.join(run, 'result.json'))) throw new Error('This run is already finished.');
  for (let round = 2; state.airspace && round < 2 + MAX_ROUNDS; round++) {
    // One at a time, because the work that waits can only land after the other side.
    for (const worker of [...WORKERS].reverse()) {
      if (hasLanded(state, worker)) continue;
      state.rounds.push(await work(run, state, worker, 'Open agreements have been decided in Jira, or other work has moved on. Check your plan and finish the work item.', round));
      save(run, 'state.json', state);
    }
  }
  report(state);
  merge(run, state);
}

function merge(run, state) {
  const main = path.join(run, 'main');
  const alone = {};
  for (const worker of WORKERS) {
    const tree = treeOf(run, worker);
    alone[worker.key] = testsPass(tree);
    git(tree, 'add', '-A');
    if (git(tree, 'status', '--porcelain').trim()) git(tree, 'commit', '-qm', worker.key);
  }
  let clean = true;
  try {
    for (const worker of WORKERS) git(main, 'merge', '-q', '--no-edit', worker.key);
  } catch {
    clean = false;
  }
  const result = {
    airspace: state.airspace, model: state.model, startedAt: state.startedAt, testsAlone: alone, mergeClean: clean,
    mergedTestsPass: clean && testsPass(main),
    landed: state.airspace ? Object.fromEntries(WORKERS.map((w) => [w.key, hasLanded(state, w)])) : undefined,
  };
  save(run, 'result.json', result);
  console.log('\nResult:', JSON.stringify(result, null, 2));
}

function report(state) {
  for (const r of state.rounds) {
    console.log(`\n${r.worker}, round ${r.round}, ${r.seconds} s, ${r.models.join(' + ')}${r.ok ? '' : ', ENDED WITH AN ERROR'}`);
    for (const c of r.airspace) console.log(`  ${c.tool}: ${[c.verdict, c.landed === undefined ? '' : `landed=${c.landed}`, c.error].filter(Boolean).join(', ') || 'ok'}`);
    if (r.denied.length) console.log(`  not allowed: ${r.denied.map((d) => String(d).slice(0, 80).replace(/\s+/g, ' ')).join(' | ')}`);
    console.log(`  said: ${String(r.said).slice(0, 600)}`);
  }
}

const [command, folder, flag] = process.argv.slice(2);
try {
  if (command === 'start' && folder && ['--with', '--without'].includes(flag)) await start(path.resolve(folder), flag === '--with');
  else if (command === 'finish' && folder) await finish(path.resolve(folder));
  else console.log('Usage: node demo/crew.mjs start <new folder> --with | --without\n       node demo/crew.mjs finish <folder>');
} catch (error) {
  console.error(`crew: ${error.message}`);
  process.exitCode = 1;
}
