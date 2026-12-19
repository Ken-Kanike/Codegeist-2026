// Optional Claude Code hook. No network calls or permission decisions.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const lifetime = 8 * 60 * 60 * 1000;
const message = 'Airspace has not seen an active plan filed in this session. Check the Jira work item and use file-plan before further edits.';

function result(value) {
  if (typeof value === 'string') return JSON.parse(value);
  if (!value || value.isError || value.error) return;
  if (value.structuredContent) return value.structuredContent;
  const blocks = Array.isArray(value) ? value : value.content;
  return Array.isArray(blocks) ? JSON.parse(blocks.find(b => b.type === 'text').text) : value;
}

function handle(event) {
  const { session_id, cwd, agent_id, hook_event_name, tool_name, tool_input } = event;
  if (!session_id || !cwd) return;
  const id = createHash('sha256').update(JSON.stringify([session_id, cwd, agent_id])).digest('hex');
  const dir = join(homedir(), '.cache', 'airspace', 'reminders');
  const marker = join(dir, id);
  if (hook_event_name === 'SessionEnd') {
    rmSync(marker, { force: true });
    return;
  }
  if (hook_event_name === 'PostToolUse') {
    const action = /^mcp__airspace__(file|finish)[-_]plan(?:_[\w-]+)?$/.exec(tool_name)?.[1];
    if (!action || !tool_input?.workItem || !tool_input.repo) return;
    const reply = result(event.tool_response);
    if (!reply || reply.error || reply.isError) return;
    const key = createHash('sha256').update(JSON.stringify([tool_input.repo, tool_input.workItem]).toLowerCase()).digest('hex');
    if (action === 'file' && reply.status === 'active' && ['clear', 'caution', 'hold'].includes(reply.verdict)) {
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      writeFileSync(marker, key, { mode: 0o600 });
    } else if (action === 'finish' && reply.landed === true && readFileSync(marker, 'utf8') === key) {
      rmSync(marker, { force: true });
    }
    return;
  }
  if (hook_event_name !== 'PreToolUse' || !/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool_name)) return;
  try {
    if (Date.now() - statSync(marker).mtimeMs < lifetime) return;
    rmSync(marker, { force: true });
  } catch { /* No readable marker. The reminder is still safe to show. */ }
  process.stdout.write(JSON.stringify({
    systemMessage: message,
    hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: message },
  }));
}

try {
  if (process.env.AIRSPACE_REMINDER !== '0') handle(JSON.parse(readFileSync(0, 'utf8')));
} catch {
  // A malformed event or unavailable cache must never prevent an edit.
}
