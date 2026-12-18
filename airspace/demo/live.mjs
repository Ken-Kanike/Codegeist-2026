/**
 * Shows what each agent does, side by side, while it happens. Also replays a finished run from its own logs.
 * It only reads what the agents report. It changes nothing.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const COLOUR = { red: 31, green: 32, yellow: 33, blue: 36, dim: 90, bold: 1 };
const paint = (colour, text) => `\x1b[${COLOUR[colour]}m${text}\x1b[0m`;
const clock = (ms) => `${String(Math.floor(ms / 60_000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const short = (text, max = 120) => (text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')} ...` : text);
// Contract ids are long. Here the name alone is enough.
const oneLine = (text) => String(text ?? '').replace(/\bcode:[^\s#]+#/g, '').replace(/[\x00-\x1f\x7f-\x9f]+/g, ' ').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();

/** What an agent is doing now. `set` is a short state that stays visible at the top of its column. */
export function describe(tool, input = {}) {
  const file = input.file_path ?? input.filePath ?? input.path;
  const name = file && String(file).split(/[\\/]/).slice(-2).join('/');
  const airspace = /(file-plan|check-plan|list-plans|propose-agreement|finish-plan)/.exec(tool)?.[1];
  if (airspace) return { text: { 'file-plan': 'Files a plan', 'check-plan': 'Checks its plan', 'list-plans': 'Looks at other work', 'propose-agreement': 'Proposes a new shape', 'finish-plan': 'Asks to land' }[airspace], airspace };
  if (/^(edit|write|multiedit|apply_patch)$/i.test(tool)) return { text: `Edits ${name ?? 'a file'}` };
  if (/^read$/i.test(tool)) return { text: `Reads ${name ?? 'a file'}`, colour: 'dim' };
  if (/^(grep|glob|toolsearch|skill|todowrite)$/i.test(tool)) return tool.toLowerCase() === 'skill' ? { text: 'Loads the Airspace skill', colour: 'dim' } : undefined;
  if (/^(bash|powershell)$/i.test(tool)) {
    const command = String(input.command ?? '');
    if (/npm test|node --test/.test(command)) return { text: 'Runs its tests', tests: true };
    if (/airspace\.mjs/.test(command)) return { text: 'Scans its code', colour: 'dim' };
    return { text: `Runs ${oneLine(command).slice(0, 40)}`, colour: 'dim' };
  }
  return undefined;
}

/** The answer of Airspace, in the words of the app. */
export function answer(tool, reply) {
  if (reply.error) return { text: oneLine(reply.error), colour: 'yellow' };
  if (tool === 'finish-plan') {
    if (reply.landed) return { text: 'LANDED', colour: 'green', set: 'Landed' };
    const why = reply.items?.find((i) => i.blocking);
    return { text: `NOT LANDED: ${short(oneLine(why?.detail ?? 'it would break other work'))}`, colour: 'yellow', set: 'Waits' };
  }
  if (tool === 'propose-agreement') return { text: `Waits for a person: ${oneLine(reply.agreement?.shape)}`, colour: 'yellow', set: 'Waits for a person' };
  if (!reply.verdict) return undefined;
  const why = reply.findings?.find((f) => f.level === reply.verdict);
  const colour = { clear: 'green', caution: 'yellow', hold: 'red' }[reply.verdict];
  return { text: `${reply.verdict.toUpperCase()}${why && reply.verdict !== 'clear' ? `: ${short(oneLine(why.brief))}` : ''}`, colour, set: reply.verdict === 'hold' ? 'On hold' : 'Works' };
}

/** Turns the log of Claude Code into steps, one line at a time. */
export function claudeSteps() {
  const open = new Map();
  return (event) => {
    const steps = [];
    for (const block of Array.isArray(event.message?.content) ? event.message.content : []) {
      if (block.type === 'tool_use') {
        const step = describe(block.name, block.input);
        open.set(block.id, step);
        if (step) steps.push(step);
      }
      if (block.type === 'tool_result') {
        const step = open.get(block.tool_use_id);
        const text = Array.isArray(block.content) ? block.content.map((c) => c.text ?? '').join('') : String(block.content ?? '');
        if (step?.airspace) {
          let reply;
          try { reply = JSON.parse(text); } catch { reply = { error: text.slice(0, 200) }; }
          const said = answer(step.airspace, reply);
          if (said) steps.push({ ...said, bold: true });
        } else if (step?.tests && !/denied|permission/i.test(text.slice(0, 200))) {
          const failed = block.is_error || /(?:^|\n)\s*(?:#|ℹ)\s*fail [1-9]/.test(text);
          steps.push(failed ? { text: 'Its tests fail', colour: 'red' } : { text: 'Its tests pass', colour: 'green' });
        }
      }
    }
    if (event.type === 'result') steps.push({ text: event.is_error ? 'Stopped with an error' : 'Stops and reports', colour: 'dim', set: 'done' });
    return steps;
  };
}

const wrap = (text, width) => {
  const lines = [''];
  for (const word of text.split(' ')) {
    const parts = word.match(new RegExp(`.{1,${width}}`, 'g')) ?? [''];
    for (const part of parts) {
      const last = lines.at(-1);
      if (!last) lines[lines.length - 1] = part;
      else if (last.length + 1 + part.length <= width) lines[lines.length - 1] = `${last} ${part}`;
      else lines.push(part);
    }
  }
  return lines;
};

/** One column per agent. Draws into a string, so it can be tested. */
export function createView({ title, workers }) {
  const columns = workers.map((w) => ({ ...w, state: 'Starts', log: [] }));
  let footer = [];
  return {
    add(key, at, step) {
      const column = columns.find((c) => c.key === key);
      if (!column) return;
      // "Stops and reports" must not hide why it stopped.
      if (step.set && !(step.set === 'done' && /Landed|Waits|hold/.test(column.state))) column.state = step.set === 'done' ? 'Done' : step.set;
      if (column.state === 'Starts') column.state = 'Works';
      column.log.push({ at, ...step });
    },
    say(text, colour) { footer = [...footer, { text, colour }].slice(-6); },
    draw(now, width = 120, height = 34) {
      const gap = 3;
      const wide = Math.max(24, Math.floor((width - gap * (columns.length - 1)) / columns.length));
      const pad = (text, colour, bold) => `${bold ? '\x1b[1m' : ''}${colour ? paint(colour, text) : text}${bold ? '\x1b[0m' : ''}${' '.repeat(Math.max(0, wide - text.length))}`;
      const rows = Math.max(6, height - 11 - footer.length);
      const stateColour = (s) => (/hold/.test(s) ? 'red' : /Waits/.test(s) ? 'yellow' : /Landed/.test(s) ? 'green' : 'blue');
      const bodies = columns.map((c) => {
        const lines = c.log.flatMap((s) => wrap(s.text, wide - 6).map((t, i) => ({ text: `${i ? '     ' : clock(s.at)} ${t}`, colour: s.colour, bold: s.bold })));
        return lines.slice(-rows);
      });
      const out = [`\x1b[1m${title}\x1b[0m   ${clock(now)}`, ''];
      const line = (cells) => out.push(cells.join(' '.repeat(gap)).trimEnd());
      line(columns.map((c) => pad(`${c.key}  ${c.name}`.slice(0, wide), 'bold')));
      const tasks = columns.map((c) => wrap(c.task, wide).slice(0, 3));
      for (let i = 0; i < Math.max(...tasks.map((t) => t.length)); i++) line(tasks.map((t) => pad(t[i] ?? '', 'dim')));
      line(columns.map((c) => pad(c.state, stateColour(c.state), true)));
      line(columns.map(() => '-'.repeat(wide)));
      for (let i = 0; i < rows; i++) line(bodies.map((b) => (b[i] ? pad(b[i].text, b[i].colour, b[i].bold) : ' '.repeat(wide))));
      out.push('', ...footer.map((f) => (f.colour ? paint(f.colour, f.text) : f.text)));
      return out.join('\n');
    },
  };
}

/** Draws the view on a real terminal, again and again, without flicker. */
export function onScreen(view, now) {
  const draw = () => process.stdout.write(`\x1b[H${view.draw(now(), process.stdout.columns, process.stdout.rows).split('\n').map((l) => `${l}\x1b[K`).join('\n')}\x1b[J`);
  process.stdout.write('\x1b[2J\x1b[?25l');
  const timer = setInterval(draw, 250);
  draw();
  return () => { clearInterval(timer); draw(); process.stdout.write('\x1b[?25h\n'); };
}

/** Plays a recorded run at its real pace, or faster. Waiting between rounds is cut, and the screen says so. */
export async function replay(run, { speed = 1, workers, title, ending }) {
  const started = JSON.parse(readFileSync(path.join(run, 'state.json'), 'utf8')).startedAt;
  const steps = [];
  let accepted = false;
  for (const file of readdirSync(run).filter((f) => /-round\d+\.jsonl$/.test(f))) {
    const [, key, round] = /^(.+)-round(\d+)\.jsonl$/.exec(file);
    const read = claudeSteps();
    let at = Date.parse(started);
    for (const line of readFileSync(path.join(run, file), 'utf8').split('\n')) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      if (event.timestamp) at = Date.parse(event.timestamp);
      accepted ||= Number(round) > 1 && /\\"status\\":\\"accepted\\"/.test(line);
      for (const step of read(event)) steps.push({ key, round: Number(round), at, step });
    }
  }
  if (!steps.length) throw new Error(`No agent logs in ${run}.`);
  steps.sort((a, b) => a.at - b.at);
  const view = createView({ title: `${title}   REPLAY of a real run${speed === 1 ? '' : `, ${speed} times faster`}, waiting time cut`, workers });
  let played = 0;
  let last = Date.parse(started);
  let from = Date.now();
  const now = () => played + (Date.now() - from) * speed;
  const stop = onScreen(view, now);
  for (const { key, at, step, round } of steps) {
    // Long gaps are a person deciding, or nothing at all.
    const gap = Math.min(Math.max(0, at - last), 4000);
    await new Promise((r) => setTimeout(r, gap / speed));
    played = now();
    from = Date.now();
    last = at;
    if (round > 1 && !view.resumed) {
      view.resumed = true;
      view.say(accepted ? 'A person pressed Accept in Jira. The waiting agents continue.' : 'Other work has landed. The waiting agents continue.', 'blue');
    }
    view.add(key, played, step);
  }
  for (const { text, colour } of ending) view.say(text, colour);
  stop();
}
