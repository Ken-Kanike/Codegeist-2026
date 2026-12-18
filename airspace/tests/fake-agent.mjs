/** Stands in for Claude Code in tests: same output format, no AI. Copies the hand-written demo code. */
import { cpSync, readFileSync } from 'node:fs';
import path from 'node:path';

const prompt = readFileSync(0, 'utf8');
const key = path.basename(process.cwd());
// A real tool once trusted PWD and read another folder. This one refuses.
if (process.env.PWD !== process.cwd()) throw new Error(`PWD points at ${process.env.PWD}`);
if (process.env.FAKE_IDLE === key) process.env.FAKE_IDLE = 'now';
const airspace = process.argv.some((a) => a.includes('mcp__airspace'));
const copy = (layer) => cpSync(path.join(import.meta.dirname, '..', 'demo', layer), '.', { recursive: true });
const calls = [];
const extra = process.env.FAKE_OUTSIDE === key ? [{ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'x', name: 'Read', input: { file_path: '../main/package.json' } }] } }] : [];
const use = (tool, reply) => calls.push({ tool, reply });
const first = prompt.startsWith('Jira work item');

if (process.env.FAKE_IDLE === 'now') {
  // Says it is done, but changed nothing.
} else if (!airspace) {
  copy(key === 'PLAT-2' ? 'pay-12' : 'pay-14-blind');
} else if (first) {
  use('file-plan', { verdict: key === 'PLAT-2' ? 'hold' : 'clear' });
  if (key === 'PLAT-2') use('propose-agreement', { agreement: { status: 'proposed' } });
  else {
    copy('pay-14-blind');
    use('finish-plan', { landed: false, verified: true, assessment: { verdict: 'caution' }, items: [{ result: 'waiting' }] });
  }
} else {
  if (key === 'PLAT-2') copy('pay-12');
  // The runner must have brought in what landed before this one.
  else if (readFileSync('src/refunds/calc.ts', 'utf8').includes('RefundOptions')) copy('pay-14-agreed');
  use('finish-plan', { landed: true, verified: true, assessment: { verdict: 'clear' }, items: [] });
}

const print = (event) => console.log(JSON.stringify(event));
extra.forEach(print);
calls.forEach(({ tool, reply }, i) => {
  print({ type: 'assistant', message: { content: [{ type: 'tool_use', id: `t${i}`, name: `mcp__airspace__${tool}_development` }] } });
  print({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: [{ type: 'text', text: JSON.stringify(reply) }] }] } });
});
print({ type: 'result', session_id: `session-${key}`, is_error: false, result: 'Done.', modelUsage: { fake: {} }, permission_denials: [] });
