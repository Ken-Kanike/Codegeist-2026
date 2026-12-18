// Collects what really happened in two recorded runs, so the video invents nothing.
// node video/data.mjs <folder of runs>
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { claudeSteps } from '../airspace/demo/live.mjs';

const runs = process.argv[2];
const here = import.meta.dirname;

function steps(run) {
  const out = [];
  for (const file of readdirSync(run).filter((f) => /-round\d+\.jsonl$/.test(f))) {
    const [, key, round] = /^(.+)-round(\d+)\.jsonl$/.exec(file);
    const read = claudeSteps();
    let at = 0;
    for (const line of readFileSync(path.join(run, file), 'utf8').split('\n')) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      if (event.timestamp) at = Date.parse(event.timestamp);
      for (const s of read(event)) out.push({ key, round: Number(round), at, text: s.text, colour: s.colour ?? '', bold: Boolean(s.bold) });
    }
  }
  out.sort((a, b) => a.at - b.at);
  const first = out.find((s) => s.at)?.at ?? 0;
  return out.map((s) => ({ ...s, at: Math.max(0, s.at - first) / 1000 }));
}

function merged(run) {
  const cwd = path.join(run, 'main');
  const test = spawnSync('npm', ['test'], { cwd, shell: true, encoding: 'utf8' }).stdout;
  return {
    log: execFileSync('git', ['log', '--graph', '--format=%s'], { cwd, encoding: 'utf8' }).trim().split('\n'),
    tests: test.split('\n').filter((l) => /^(ok|not ok) |^ {2}error:|^# (pass|fail) /.test(l)).map((l) => l.trimEnd()),
  };
}

const data = {};
for (const name of ['without-8', 'with-14']) {
  const run = path.join(runs, name);
  data[name] = { steps: steps(run), ...merged(run) };
}
writeFileSync(path.join(here, 'data.json'), JSON.stringify(data, null, 1));
