import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module
import { agents } from '../demo/agents.mjs';
// @ts-expect-error plain JavaScript module
import { isOutside } from '../demo/crew.mjs';

/** Runs the real runner with real git and real tests. Only the AI is replaced. */
let folder: string;
beforeAll(() => { folder = mkdtempSync(path.join(tmpdir(), 'airspace-crew-')); });
afterAll(() => rmSync(folder, { recursive: true, force: true, maxRetries: 5 }));

const crew = (...args: string[]) => crewWith({}, ...args);
const crewWith = (extra: Record<string, string>, ...args: string[]) => {
  const { CREW_REPORT_KEY: _a, CREW_REFUND_KEY: _b, CREW_RECEIPT_KEY: _c, ...env } = process.env;
  const done = spawnSync(process.execPath, ['demo/crew.mjs', ...args], { encoding: 'utf8', env: { ...env, ...extra, CREW_FAKE_AGENT: path.resolve('tests/fake-agent.mjs') } });
  return done.stdout + done.stderr;
};
const result = (name: string) => JSON.parse(readFileSync(path.join(folder, name, 'result.json'), 'utf8'));

describe('crew runner', () => {
  it('shows the break without Airspace', () => {
    crew('run', path.join(folder, 'without-1'), '--without');
    expect(result('without-1')).toMatchObject({ airspace: false, finished: true, testsAlone: { 'PLAT-1': true, 'PLAT-2': true }, mergeClean: true, mergedTestsPass: false });
  }, 60_000);

  it('does not count a run where an agent changed nothing', () => {
    crewWith({ FAKE_IDLE: 'PLAT-1' }, 'run', path.join(folder, 'idle'), '--without');
    expect(result('idle')).toMatchObject({ finished: false, mergedTestsPass: false });
    rmSync(path.join(folder, 'idle'), { recursive: true, force: true });
  }, 60_000);

  it('stops everything when an agent leaves its own folder', () => {
    const text = crewWith({ FAKE_OUTSIDE: 'PLAT-1' }, 'run', path.join(folder, 'outside'), '--without');
    expect(text).toMatch(/STOPPED\. PLAT-1 went outside its own folder/);
    expect(() => result('outside')).toThrow();
    rmSync(path.join(folder, 'outside'), { recursive: true, force: true });
  }, 60_000);

  it('does not start an agent on an outside model by default', () => {
    expect(crew('start', path.join(folder, 'x'), '--without', '--agents', 'claude,opencode')).toMatch(/Off by default/);
  });

  it('waits for a person, then lands the shared change first and the rest after it', () => {
    const run = path.join(folder, 'with-1');
    expect(crew('start', run, '--with')).toMatch(/press Accept or Reject/);
    crew('finish', run);
    expect(result('with-1')).toMatchObject({ airspace: true, finished: true, mergeClean: true, mergedTestsPass: true, landed: { 'PLAT-1': true, 'PLAT-2': true } });
    const state = JSON.parse(readFileSync(path.join(run, 'state.json'), 'utf8'));
    expect(state.merges.map((m: { worker: string }) => m.worker)).toEqual(['PLAT-2', 'PLAT-1']);
    expect(crew('finish', run)).toMatch(/already finished/);
    // The replay shows what is in the logs, and says that it is a replay.
    const shown = crew('replay', run);
    expect(shown).toContain('REPLAY of a real run');
    expect(shown).toMatch(/LANDED[\s\S]*Tests on the merged code: PASS/);
  }, 60_000);

  it('lists every run, also one that stopped half way', () => {
    crew('start', path.join(folder, 'with-2'), '--with', '--change-later');
    const text = crew('summary', folder);
    expect(text).toContain('Without Airspace: 0 of 1 finished runs');
    expect(text).toContain('| with-1 | With | Claude Code, Claude Code | together |');
    expect(text).toContain('| with-2 | With | Claude Code, Claude Code | change later |');
    expect(text).toContain('With Airspace: 1 of 1 finished runs passed all tests after the merge. 1 more did not finish.');
  }, 60_000);

  it('refuses a folder inside this repository and an unknown agent', () => {
    expect(crew('start', 'demo/.work/x', '--with')).toMatch(/outside this repository/);
    expect(crew('start', path.join(folder, 'x'), '--with', '--agents', 'claude,nobody')).toMatch(/--agents needs/);
  });
});

describe('the folder of a run', () => {
  it.each([
    ['D:\\temp\\run', true], ['C:\\work\\run', true], ['C:\\work', true],
    ['C:\\work\\repo', false], ['C:\\work\\repo\\run', false], ['C:\\work\\repo\\..run', false],
  ])('%s is outside the repository: %s', (folder, outside) => {
    expect(isOutside('C:\\work\\repo', folder, path.win32)).toBe(outside);
  });
});

describe('agent logs', () => {
  const reply = JSON.stringify({ verdict: 'hold' });
  it('reads OpenCode', () => {
    const done = agents.opencode.read([
      { type: 'tool_use', sessionID: 'ses_1', part: { tool: 'airspace_file-plan_development', state: { status: 'completed', output: reply } } },
      { type: 'text', sessionID: 'ses_1', part: { text: 'On hold.' } },
    ]);
    expect(done).toMatchObject({ session: 'ses_1', ok: true, said: 'On hold.', airspace: [{ tool: 'file-plan', verdict: 'hold' }] });
  });
  it('reads Codex, in the format its documentation describes', () => {
    const done = agents.codex.read([
      { type: 'thread.started', thread_id: 'th_1' },
      { type: 'item.completed', item: { type: 'mcp_tool_call', server: 'airspace', tool: 'file-plan', status: 'completed', result: { content: [{ type: 'text', text: reply }] } } },
      { type: 'item.completed', item: { type: 'agent_message', text: 'On hold.' } },
    ]);
    expect(done).toMatchObject({ session: 'th_1', ok: true, said: 'On hold.', airspace: [{ tool: 'file-plan', verdict: 'hold' }] });
  });
  it('notices paths outside the folder, also inside commands', () => {
    const paths = (input: object) => agents.opencode.read([{ type: 'tool_use', sessionID: 's', part: { tool: 'bash', state: { status: 'completed', input } } }]).paths;
    expect(paths({ command: 'ls -la "C:/Users/me/My Files" && cat ../.mcp.json' })).toEqual(['C:/Users/me/My Files', '../.mcp.json']);
    expect(paths({ command: 'find /c/Users/me -name x' })).toEqual(['/c/Users/me']);
    expect(paths({ command: 'node ../airspace.mjs diff --base main; npm test' })).toEqual([]);
  });
  it('lets Claude Code read and edit only in its own folder', () => {
    const { args } = agents.claude.command({ airspace: true });
    const allowed = args[args.indexOf('--allowedTools') + 1].split(',');
    expect(allowed).toContain('Edit(./**)');
    for (const open of ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash', 'PowerShell']) expect(allowed).not.toContain(open);
  });
  it('gives no agent a way around its permissions', () => {
    for (const agent of Object.values(agents) as { command(o: object): { args: string[] } }[]) {
      expect(agent.command({ airspace: true }).args.join(' ')).not.toMatch(/dangerously|yolo|--auto\b/);
    }
    const rules = JSON.parse(agents.opencode.command({ airspace: false }).env.OPENCODE_CONFIG_CONTENT);
    expect(rules.permission).toMatchObject({ bash: { '*': 'deny' }, external_directory: 'deny', webfetch: 'deny' });
  });
});
