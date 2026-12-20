/**
 * The crew: real AI agents, each with its own task, its own copy of the code and no view of the others.
 *
 *   node demo/crew.mjs run <folder> --with        the whole story: start, wait for you, continue, merge, test
 *   node demo/crew.mjs run <folder> --without     the same tasks, no Airspace
 *   node demo/crew.mjs start | finish <folder>    the same in two steps, when you cannot keep a terminal open
 *   node demo/crew.mjs summary <folder of runs>   one table of every run, good or bad
 *
 *   node demo/crew.mjs replay <folder>            plays a recorded run again from its own logs (--speed 2 is faster)
 *
 *   --live                                        with "run": shows all agents side by side while they work
 *   --agents claude,opencode,codex                who does the tasks. Two or three names. Default: claude,claude
 *   --change-later                                the agent that changes shared code starts 10 seconds after the others
 *
 * Use a new folder outside this repository for every run. Inside it, agents would read our project rules.
 * The result is whatever happens. It is saved in <folder>/result.json, good or bad.
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rehearse } from '../cli/rehearse.mjs';
import { agents } from './agents.mjs';
import { claudeSteps, createView, onScreen, replay } from './live.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.join(here, '..');
const MAX_ROUNDS = 4;
const TIME_LIMIT = 15 * 60_000;
const LATER = process.env.CREW_FAKE_AGENT ? 0.5 : 10; // seconds

// Work item keys must exist on the Jira site you are signed in to.
const TASKS = [
  {
    key: process.env.CREW_REPORT_KEY ?? 'PLAT-1',
    task: 'Add `totalRefunded(requests)` in `src/reports/refunds.ts`. It must add up refunds using `calculateRefund`. Add a test.',
  },
  {
    key: process.env.CREW_REFUND_KEY ?? 'PLAT-2',
    changesShared: true,
    task: 'Support partial refunds. `calculateRefund` must take an options object with amount and reason, and reject an empty reason. Update its tests.',
  },
  {
    key: process.env.CREW_RECEIPT_KEY ?? 'PLAT-3',
    task: 'Add `refundReceipt(order, request)` in `src/receipts/receipt.ts`. It returns one line of text with the order id and the refunded amount, worked out with `calculateRefund`. Add a test.',
  },
];

const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=Crew', '-c', 'user.email=crew@example.invalid', '-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', '-c', 'commit.gpgsign=false', ...args], {
    cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
// NODE_TEST_CONTEXT would make a nested run report to its parent instead of failing.
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT'));
const testsPass = (dir) => spawnSync(process.execPath, ['--test', 'tests/*.test.ts'], { cwd: dir, env: cleanEnv, encoding: 'utf8' }).status === 0;
const mainOf = (run) => path.join(run, 'main');
const treeOf = (run, worker) => path.join(run, worker.key);
const save = (run, name, value) => writeFileSync(path.join(run, name), JSON.stringify(value, null, 2));
const load = (run, name) => JSON.parse(readFileSync(path.join(run, name), 'utf8'));

/** The live view, when it is on. Then nothing else may write to the screen. */
let live;
const say = (text, colour) => (live ? live.view.say(text.trim(), colour) : console.log(text));
const columnsOf = (workers) => workers.map((w) => ({ key: w.key, name: agents[w.agent].name, task: w.task.replace(/`/g, '') }));
const titleOf = (airspace) => (airspace ? 'WITH AIRSPACE' : 'WITHOUT AIRSPACE');

function goLive(state) {
  const began = Date.now();
  const view = createView({ title: titleOf(state.airspace), workers: columnsOf(state.workers) });
  const now = () => Date.now() - began;
  live = { view, now, stop: onScreen(view, now) };
}

/** Passes complete lines of an agent's log to the live view. */
function watch(worker) {
  if (!live || worker.agent !== 'claude') return () => {};
  const read = claudeSteps();
  let rest = '';
  return (data) => {
    const lines = (rest + data).split('\n');
    rest = lines.pop();
    for (const line of lines) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      for (const step of read(event)) live.view.add(worker.key, live.now(), step);
    }
  };
}

/** Runs one agent to its end, without a person, and reads what it did from its own log. */
function work(run, state, worker, prompt, round) {
  const agent = agents[worker.agent];
  const model = process.env[`CREW_${worker.agent.toUpperCase()}_MODEL`];
  const { bin, args, env } = agent.command({ airspace: state.airspace, session: state.sessions[worker.key], model });
  // Tests put a stand-in here, so that checking this script costs nothing.
  const fake = process.env.CREW_FAKE_AGENT;
  // On Windows these tools are .cmd files, which only start through a shell. So nothing unusual may be in there.
  const shell = !fake && agent.shell && process.platform === 'win32';
  if (shell && args.some((a) => !/^[\w./:@=-]+$/.test(a))) throw new Error(`Unexpected character in the ${bin} command.`);
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const child = spawn(fake ? process.execPath : bin, fake ? [fake, ...args] : args, {
      // Some tools trust PWD more than their real folder. It must never point at the place this script was started from.
      cwd: treeOf(run, worker), env: { ...cleanEnv, ...env, PWD: treeOf(run, worker), OLDPWD: undefined, INIT_CWD: undefined }, shell, timeout: TIME_LIMIT, stdio: ['pipe', 'pipe', 'pipe'],
    });
    let out = '';
    let err = '';
    const show = watch(worker);
    child.stdout.setEncoding('utf8').on('data', (d) => { out += d; show(d); });
    child.stderr.on('data', (d) => (err += d));
    child.stdin.on('error', () => {}); // The agent may stop before it reads everything. Its exit is reported below.
    child.on('error', reject);
    child.on('close', () => {
      writeFileSync(path.join(run, `${worker.key}-round${round}.jsonl`), out);
      const done = agent.read(out.split('\n').flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } }));
      const seconds = Math.round((Date.now() - started) / 1000);
      if (!done) {
        return resolve({ worker: worker.key, agent: worker.agent, round, seconds, models: [], ok: false, airspace: [], denied: [], said: `Ended without a result. ${err.slice(0, 300)}` });
      }
      state.sessions[worker.key] = done.session;
      const { session: _, paths, ...rest } = done;
      rest.leftFolder = paths.filter((p) => !isInside(treeOf(run, worker), p));
      resolve({ worker: worker.key, agent: worker.agent, round, seconds, ...rest });
    });
    child.stdin.end(prompt);
  });
}

/** True for paths in the agent's own folder. "/c/Users" is how Git Bash writes "C:\\Users". */
function isInside(folder, named) {
  const full = path.resolve(folder, process.platform === 'win32' ? named.replace(/^\/([a-z])\//, '$1:/') : named);
  const step = path.relative(folder, full);
  return !step.startsWith('..') && !path.isAbsolute(step);
}

/** Stops the whole run when an agent left its own folder. Nothing is merged and nobody continues. */
function stopIfOutside(run, state, rounds) {
  const left = rounds.filter((r) => r.leftFolder?.length);
  if (!left.length) return;
  save(run, 'state.json', state);
  writeFileSync(path.join(run, 'note.txt'), `Stopped, because ${left.map((r) => r.worker).join(', ')} went outside its own folder.`);
  throw new Error(`STOPPED. ${left.map((r) => `${r.worker} went outside its own folder: ${r.leftFolder.slice(0, 5).join(', ')}`).join('; ')}`);
}

const hasLanded = (state, worker) => state.rounds.some((r) => r.worker === worker.key && r.airspace.some((c) => c.landed === true));

/** On Windows, the relative path to another drive is an absolute path. */
export function isOutside(root, folder, p = path) {
  const way = p.relative(root, folder);
  return way === '..' || way.startsWith(`..${p.sep}`) || p.isAbsolute(way);
}

function setUp(run, airspace, names) {
  if (existsSync(run)) throw new Error(`${run} already exists. Use a new folder for every run.`);
  if (!isOutside(path.join(app, '..'), run)) throw new Error('Use a folder outside this repository.');
  const workers = names.map((agent, i) => ({ ...TASKS[i], agent }));
  const main = mainOf(run);
  mkdirSync(main, { recursive: true });
  cpSync(path.join(here, 'base'), main, { recursive: true });
  git(main, 'init', '-q', '-b', 'main');
  // Instructions for the agents are not part of the project, so they stay out of every commit.
  writeFileSync(path.join(main, '.git', 'info', 'exclude'), '.claude/\n.agents/\nCLAUDE.md\nAGENTS.md\n');
  git(main, 'add', '-A');
  git(main, 'commit', '-qm', 'base');
  for (const worker of workers) {
    const tree = treeOf(run, worker);
    git(main, 'worktree', 'add', '-q', '-b', worker.key, tree);
    if (!airspace) continue;
    for (const dir of ['.claude', '.agents']) cpSync(path.join(app, 'skills'), path.join(tree, dir, 'skills'), { recursive: true });
    const rules = [
      'Other agents work in this repository at the same time. Follow the skill `avoid-broken-contracts` for every coding task.',
      'If you cannot load skills, read `.agents/skills/avoid-broken-contracts/SKILL.md`.',
      `- Repository name for Airspace: \`crew/${path.basename(run)}\``,
      '- Airspace scanner: `node ../airspace.mjs`. The main branch is `main`.',
      '- On hold: propose an agreement, then stop and report. A person will tell you when it is decided.', '',
    ].join('\n');
    for (const file of ['CLAUDE.md', 'AGENTS.md']) writeFileSync(path.join(tree, file), rules);
  }
  if (airspace) writeFileSync(path.join(run, 'airspace.mjs'), `import ${JSON.stringify(pathToFileURL(path.join(app, 'cli', 'airspace.mjs')).href)};\n`);
  return workers;
}

async function start(run, airspace, names, { changeLater = false, showLive = false } = {}) {
  const workers = setUp(run, airspace, names);
  const state = { airspace, changeLater, repo: `crew/${path.basename(run)}`, workers, startedAt: new Date().toISOString(), sessions: {}, rounds: [], merges: [] };
  save(run, 'state.json', state);
  if (showLive) goLive(state);
  say(`${workers.map((w) => `${w.key}: ${agents[w.agent].name}`).join(', ')}. Working at the same time${changeLater ? `, the shared change ${LATER} seconds later` : ''}...`);
  const prompt = (w) => `Jira work item ${w.key}: ${w.task}\n\nWork only in this folder. Run the tests with \`npm test\`. Do not commit.`;
  const begin = async (w) => {
    if (changeLater && w.changesShared) await new Promise((r) => setTimeout(r, LATER * 1000));
    return work(run, state, w, prompt(w), 1);
  };
  state.rounds.push(...(await Promise.all(workers.map(begin))));
  report(state.rounds);
  stopIfOutside(run, state, state.rounds);
  // With Airspace, only work that passed the landing check is merged. Without it, everything is, as usual.
  for (const worker of inOrder(workers)) if (!airspace || hasLanded(state, worker)) merge(run, state, worker);
  save(run, 'state.json', state);
  return state;
}

/** The task that changes shared code goes first, because the others may have to wait for it. */
const inOrder = (workers) => [...workers].sort((a, b) => Number(b.changesShared ?? false) - Number(a.changesShared ?? false));

function commit(tree, message) {
  git(tree, 'add', '-A');
  if (git(tree, 'status', '--porcelain').trim()) git(tree, 'commit', '-qm', message);
}

function tryMerge(dir, branch) {
  try {
    git(dir, 'merge', '-q', '--no-edit', branch);
    return true;
  } catch {
    git(dir, 'merge', '--abort');
    return false;
  }
}

function merge(run, state, worker) {
  if (state.merges.some((m) => m.worker === worker.key)) return;
  const tree = treeOf(run, worker);
  const testsAlone = testsPass(tree);
  commit(tree, worker.key);
  // An agent that changed nothing did not do its task, whatever it said.
  const worked = git(tree, 'diff', '--name-only', git(tree, 'merge-base', 'main', 'HEAD').trim(), 'HEAD').trim() !== '';
  state.merges.push({ worker: worker.key, worked, testsAlone, clean: tryMerge(mainOf(run), worker.key) });
  const { clean } = state.merges.at(-1);
  if (live) say(`${worker.key}: own tests ${testsAlone ? 'pass' : 'FAIL'}, git merge ${clean ? 'clean' : 'CONFLICT'}.`, testsAlone && clean ? 'green' : 'red');
}

async function proceed(run, state, decide) {
  for (let round = Math.max(...state.rounds.map((r) => r.round)) + 1; round <= MAX_ROUNDS; round++) {
    const waiting = state.workers.filter((w) => !hasLanded(state, w));
    if (!waiting.length) break;
    if (!(await decide(round))) return false;
    for (const worker of inOrder(waiting)) {
      const tree = treeOf(run, worker);
      commit(tree, `${worker.key} in progress`);
      const updated = tryMerge(tree, 'main');
      const prompt = [
        'Open agreements have been decided in Jira, or other work has moved on.',
        updated ? 'Your branch now contains everything that has landed on main.' : 'Your branch could not be updated from main because of a conflict.',
        'Check your plan with Airspace and finish the work item.',
      ].join(' ');
      const result = await work(run, state, worker, prompt, round);
      state.rounds.push(result);
      report([result]);
      stopIfOutside(run, state, [result]);
      if (hasLanded(state, worker)) merge(run, state, worker);
      save(run, 'state.json', state);
    }
  }
  return true;
}

function conclude(run, state) {
  const main = mainOf(run);
  const landed = state.airspace ? Object.fromEntries(state.workers.map((w) => [w.key, hasLanded(state, w)])) : undefined;
  const finished = state.rounds.every((r) => r.ok || state.airspace) && state.merges.length === state.workers.length && state.merges.every((m) => m.worked);
  const mergeClean = state.merges.every((m) => m.clean);
  const result = {
    airspace: state.airspace, agents: state.workers.map((w) => w.agent), startedAt: state.startedAt, finished,
    testsAlone: Object.fromEntries(state.merges.map((m) => [m.worker, m.testsAlone])), mergeClean,
    mergedTestsPass: finished && mergeClean && testsPass(main), landed,
  };
  if (!state.airspace) {
    // Would the rehearsal have caught it? It reads the agents' real branches and knows nothing about the result.
    const { conflicts, clashes } = rehearse({ root: main, base: git(main, 'rev-list', '--max-parents=0', 'main').trim(), branches: state.workers.map((w) => w.key) });
    result.rehearsal = { conflicts, clashes };
  }
  save(run, 'result.json', result);
  if (live) {
    for (const { text, colour } of endingOf(result)) say(text, colour);
    live.stop();
    live = undefined;
    return;
  }
  console.log('\nResult:', JSON.stringify(result, null, 2));
}

/** The last lines of the view: what the whole run came to. */
function endingOf(result) {
  if (!result.finished) return [{ text: 'Not finished.', colour: 'yellow' }];
  const pass = result.mergedTestsPass;
  return [
    { text: `All work merged. Tests on the merged code: ${pass ? 'PASS' : 'FAIL'}`, colour: pass ? 'green' : 'red' },
    ...(result.rehearsal?.clashes ?? []).slice(0, 2).map((c) => ({ text: `  ${c.problem}`.slice(0, 160), colour: 'red' })),
  ];
}

/** Once the shared change has landed, its shape is final, so an open proposal needs no decision any more. */
const needsDecision = (state) =>
  state.rounds.some((r) => r.airspace.some((c) => c.tool === 'propose-agreement' && !c.error)) &&
  state.workers.some((w) => w.changesShared && !hasLanded(state, w));

function tellPerson(state) {
  const proposed = needsDecision(state);
  if (state.workers.every((w) => hasLanded(state, w))) return;
  say(`\n${proposed ? `An agent is waiting for you. Open the Airspace page in Jira, choose ${state.repo} and press Accept or Reject.` : 'Not everything has landed yet.'}`, 'yellow');
}

async function askPerson(state) {
  tellPerson(state);
  if (!needsDecision(state)) return true;
  if (!process.stdin.isTTY) return false;
  if (live) {
    say('Press Enter here when you have decided.', 'yellow');
    await new Promise((r) => process.stdin.resume().once('data', r));
    process.stdin.pause();
    return true;
  }
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  await terminal.question('Press Enter when you are ready to continue. ');
  terminal.close();
  return true;
}

function report(rounds) {
  if (live) return;
  for (const r of rounds) {
    console.log(`\n${r.worker}, ${agents[r.agent].name}, round ${r.round}, ${r.seconds} s${r.models.length ? `, ${r.models.join(' + ')}` : ''}${r.ok ? '' : ', ENDED WITH AN ERROR'}`);
    for (const c of r.airspace) console.log(`  ${c.tool}: ${[c.verdict, c.landed === undefined ? '' : `landed=${c.landed}`, c.error].filter(Boolean).join(', ') || 'ok'}`);
    if (r.denied.length) console.log(`  not allowed: ${r.denied.map((d) => String(d).slice(0, 80).replace(/\s+/g, ' ')).join(' | ')}`);
    console.log(`  said: ${String(r.said).slice(0, 600)}`);
  }
}

/** Every folder counts, also the runs that stopped half way. Nothing is left out quietly. */
export function summarize(folder) {
  const rows = readdirSync(folder, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(folder, d.name, 'main')))
    .map((d) => {
      const dir = path.join(folder, d.name);
      const state = existsSync(path.join(dir, 'state.json')) ? load(dir, 'state.json') : undefined;
      const result = existsSync(path.join(dir, 'result.json')) ? load(dir, 'result.json') : undefined;
      const airspace = result?.airspace ?? state?.airspace ?? existsSync(path.join(dir, 'airspace.mjs'));
      const used = result?.agents ?? state?.workers?.map((w) => w.agent) ?? ['claude', 'claude'];
      const complete = !!result && result.finished !== false;
      const alone = Object.values(result?.testsAlone ?? {});
      return {
        name: d.name, airspace, complete, pass: complete && result.mergedTestsPass,
        cells: [
          d.name, airspace ? 'With' : 'Without', used.map((a) => agents[a].name).join(', '), state?.changeLater ? 'change later' : 'together', (state?.startedAt ?? '').slice(0, 10) || 'unknown',
          complete ? `${alone.filter(Boolean).length} of ${alone.length}` : '', complete ? (result.mergeClean ? 'clean' : 'conflict') : '',
          complete ? (result.mergedTestsPass ? 'pass' : '**fail**') : 'not finished',
        ],
      };
    })
    .sort((a, b) => Number(a.airspace) - Number(b.airspace) || a.name.localeCompare(b.name, 'en', { numeric: true }));
  const notes = readdirSync(folder).filter((name) => existsSync(path.join(folder, name, 'note.txt')))
    .map((name) => `- ${name}: ${readFileSync(path.join(folder, name, 'note.txt'), 'utf8').trim()}`);
  const total = (airspace) => {
    const all = rows.filter((r) => r.airspace === airspace);
    const done = all.filter((r) => r.complete);
    if (!done.length) return `- ${airspace ? 'With' : 'Without'} Airspace: no finished runs yet. ${all.length} did not finish.`;
    return `- ${airspace ? 'With' : 'Without'} Airspace: ${done.filter((r) => r.pass).length} of ${done.length} finished runs passed all tests after the merge. ${all.length - done.length} more did not finish.`;
  };
  return [
    '# Trial results', '',
    'Real AI agents, the same tasks, with and without Airspace. Made by `node demo/crew.mjs summary`. Do not edit by hand.', '',
    '**Read this first.** The sample is small, and the tasks were designed to clash. This is not a general rate.', '',
    total(false), total(true), '',
    '| Run | Airspace | Agents | Start | Date | Passed alone | Merge | Merged tests |', '|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.cells.join(' | ')} |`), '',
    ...(notes.length ? ['**Notes**', '', ...notes, ''] : []),
    '"Change later" means that the agent that changes the shared function started 10 seconds after the others.', '',
    'With Airspace, "passed alone" is measured when a work item lands. Work that waited already contains the change it waited for.', '',
  ].join('\n');
}

async function main([command, folder, ...flags]) {
  const run = folder && path.resolve(folder);
  const mode = flags.find((f) => f === '--with' || f === '--without');
  const names = (flags.includes('--agents') ? flags[flags.indexOf('--agents') + 1] ?? '' : 'claude,claude').split(',');
  if ((command === 'run' || command === 'start') && run && mode) {
    const unknown = names.find((n) => !Object.hasOwn(agents, n));
    if (unknown !== undefined || names.length < 2 || names.length > TASKS.length) throw new Error(`--agents needs two or three of: ${Object.keys(agents).join(', ')}.`);
    const outside = names.filter((n) => agents[n].outsideModel);
    if (outside.length && process.env.CREW_ALLOW_OUTSIDE_MODELS !== 'yes') throw new Error(`${outside.join(', ')} sends what it reads to another company. Off by default. Only the person who owns the code may set CREW_ALLOW_OUTSIDE_MODELS=yes.`);
    const state = await start(run, mode === '--with', names, { changeLater: flags.includes('--change-later'), showLive: command === 'run' && flags.includes('--live') });
    if (!state.airspace) return conclude(run, state);
    if (command === 'run' && (await proceed(run, state, () => askPerson(state)))) return conclude(run, state);
    live?.stop();
    live = undefined;
    if (command === 'start') tellPerson(state);
    return console.log(`Afterwards run: node demo/crew.mjs finish ${JSON.stringify(folder)}`);
  }
  if (command === 'finish' && run) {
    if (existsSync(path.join(run, 'result.json'))) throw new Error('This run is already finished.');
    const state = load(run, 'state.json');
    if (!state.workers || !state.merges) throw new Error('This run was started with an older version. Start a new one.');
    await proceed(run, state, async () => true);
    return conclude(run, state);
  }
  if (command === 'replay' && run) {
    const { workers, airspace } = load(run, 'state.json');
    const speed = Number(flags[flags.indexOf('--speed') + 1]) || 1;
    return replay(run, { speed: flags.includes('--speed') ? speed : 1, workers: columnsOf(workers), title: titleOf(airspace), ending: endingOf(load(run, 'result.json')) });
  }
  if (command === 'summary' && run) {
    const file = path.join(app, 'docs', 'trial-results.md');
    const text = summarize(run);
    if (flags.includes('--write')) writeFileSync(file, text);
    return console.log(text);
  }
  console.log('Usage: node demo/crew.mjs run|start <new folder> --with|--without [--agents claude,opencode]\n       node demo/crew.mjs finish <folder>\n       node demo/crew.mjs replay <folder> [--speed 2]\n       node demo/crew.mjs summary <folder of runs> [--write]');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`crew: ${error.message}`);
    process.exitCode = 1;
  });
}
