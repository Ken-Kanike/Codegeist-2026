import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module
import { claudeSteps, createView } from '../demo/live.mjs';

const use = (id: string, name: string, input = {}) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } });
const reply = (id: string, value: unknown) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: typeof value === 'string' ? value : [{ type: 'text', text: JSON.stringify(value) }] }] } });
const plain = (text: string) => text.replace(/\x1b\[[0-9;]*m/g, '');

describe('live view', () => {
  it('shows what the agent did and what Airspace answered, word for word', () => {
    const read = claudeSteps();
    const texts = [
      use('1', 'mcp__airspace__file-plan_development'),
      reply('1', { verdict: 'hold', findings: [{ level: 'hold', brief: 'PLAT-1 relies on code:src/calc.ts#total today.' }] }),
      use('2', 'Bash', { command: 'npm test' }), reply('2', 'ℹ pass 2\nℹ fail 1'),
      use('3', 'mcp__airspace__finish-plan_development'),
      reply('3', { landed: false, items: [{ blocking: true, detail: 'PLAT-2 must land first.' }] }),
      use('4', 'mcp__airspace__finish-plan_development'), reply('4', { landed: true }),
    ].flatMap((event) => read(event)).map((s: { text: string }) => s.text);
    expect(texts).toEqual(['Files a plan', 'HOLD: PLAT-1 relies on total today.', 'Runs its tests', 'Its tests fail', 'Asks to land', 'NOT LANDED: PLAT-2 must land first.', 'Asks to land', 'LANDED']);
  });

  it('fits the window, also with three agents, long words and control characters', () => {
    const view = createView({ title: 'T', workers: ['A-1', 'A-2', 'A-3'].map((key) => ({ key, name: 'Claude Code', task: 'x'.repeat(200) })) });
    const [step] = claudeSteps()(use('1', 'Bash', { command: `\x1b[2Jrm ${'y'.repeat(300)}` }));
    expect(step.text).not.toContain('\x1b');
    for (let i = 0; i < 99; i++) view.add('A-2', i, { text: 'z'.repeat(70) });
    const lines = plain(view.draw(0, 100, 30)).split('\n');
    expect(lines.length).toBeLessThanOrEqual(30);
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(100);
  });
});
