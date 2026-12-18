/**
 * How to start each kind of agent, and how to read what it did from its own log.
 * Prompts always go through standard input, so no text ever becomes part of a command line.
 */
const ENDPOINT = 'https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1';
const TESTS = ['npm test', 'npm test *', 'node --test *', 'git status *', 'git diff *', 'git log *'];
const SCANNER = 'node ../airspace.mjs *';
const TOOLS = ['file-plan', 'check-plan', 'list-plans', 'propose-agreement', 'finish-plan'];

const textOf = (content) => (Array.isArray(content) ? content.map((c) => c.text ?? '').join('') : String(content ?? ''));

/** Turns one tool reply into the few facts we keep. Returns undefined when it is not an Airspace tool. */
function call(name, reply, failure) {
  // Outside production the tool names have an ending, such as file-plan_development.
  const tool = TOOLS.find((t) => name.replace(/^(mcp__)?airspace_+/, '').replace(/_\w+$/, '') === t);
  if (!tool) return undefined;
  let value = {};
  try { value = JSON.parse(reply); } catch { value = { error: String(reply).slice(0, 300) }; }
  return {
    tool, verdict: value.verdict ?? value.assessment?.verdict, landed: value.landed, verified: value.verified,
    items: value.items, error: failure ?? value.error,
  };
}

/** Every path an agent named: in a file tool, or as an absolute path or a step upwards in a command. */
function pathsIn(input) {
  const named = [input?.file_path, input?.filePath, input?.path].filter(Boolean);
  const command = String(input?.command ?? '').replaceAll('node ../airspace.mjs', '');
  return [...named, ...[...command.matchAll(/"([A-Za-z]:[\\/][^"]*|\/[^"]*|\.\.[^"]*)"|(?<![\w.:/\\-])([A-Za-z]:[\\/][^\s;|&"']*|\/[a-z]\/[^\s;|&"']*|\.\.(?:[\\/][^\s;|&"']*)?)(?=[\s;|&"']|$)/g)].map((m) => m[1] ?? m[2])];
}

export const agents = {
  claude: {
    name: 'Claude Code',
    command({ airspace, session, model }) {
      const allowed = [
        // Reading is allowed in the agent's own folder without a rule. A plain 'Read' here would open the whole computer.
        'Edit(./**)',
        ...TESTS.flatMap((c) => [`Bash(${c})`, `PowerShell(${c})`]),
        ...(airspace ? ['mcp__airspace', 'Skill', `Bash(${SCANNER})`, `PowerShell(${SCANNER})`] : []),
      ];
      const servers = airspace ? { airspace: { type: 'http', url: ENDPOINT } } : {};
      return {
        bin: 'claude',
        args: [
          '-p', '--model', model ?? 'sonnet', '--output-format', 'stream-json', '--verbose',
          '--setting-sources', 'project', '--strict-mcp-config', '--mcp-config', JSON.stringify({ mcpServers: servers }),
          '--permission-prompts', 'none', '--allowedTools', allowed.join(','),
          ...(session ? ['--resume', session] : []),
        ],
      };
    },
    read(events) {
      const end = events.findLast((e) => e.type === 'result');
      if (!end) return undefined;
      const blocks = events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));
      const results = new Map(blocks.filter((b) => b.type === 'tool_result').map((b) => [b.tool_use_id, textOf(b.content)]));
      const refused = new Set(blocks.filter((b) => b.type === 'tool_result' && b.is_error).map((b) => b.tool_use_id));
      return {
        session: end.session_id, ok: !end.is_error, said: end.result, models: Object.keys(end.modelUsage ?? {}),
        airspace: blocks.filter((b) => b.type === 'tool_use' && b.name.startsWith('mcp__airspace__')).map((b) => call(b.name, results.get(b.id) ?? '')).filter(Boolean),
        // A refused call never ran, so it reached nothing.
        paths: blocks.filter((b) => b.type === 'tool_use' && !refused.has(b.id)).flatMap((b) => pathsIn(b.input)),
        denied: (end.permission_denials ?? []).map((d) => d.tool_input?.command ?? d.tool_name),
      };
    },
  },

  opencode: {
    name: 'OpenCode',
    outsideModel: true,
    shell: true,
    command({ airspace, session, model }) {
      const bash = { '*': 'deny' };
      for (const c of [...TESTS, ...(airspace ? [SCANNER] : [])]) bash[c] = 'allow';
      const rules = {
        share: 'disabled',
        permission: { edit: 'allow', bash, webfetch: 'deny', websearch: 'deny', external_directory: 'deny' },
        ...(airspace ? { mcp: { airspace: { type: 'remote', url: ENDPOINT, enabled: true } } } : {}),
      };
      return {
        bin: 'opencode',
        args: ['run', '--format', 'json', '--model', model ?? 'opencode/deepseek-v4.1-flash-free', ...(session ? ['--session', session] : [])],
        env: {
          // The limits travel with the process, so they hold in whatever folder it thinks it is in.
          OPENCODE_CONFIG_CONTENT: JSON.stringify(rules),
          // Your own ~/.claude/CLAUDE.md must not reach the agent.
          OPENCODE_DISABLE_CLAUDE_CODE_PROMPT: '1',
        },
      };
    },
    read(events) {
      const session = events.find((e) => e.sessionID)?.sessionID;
      if (!session) return undefined;
      const tools = events.filter((e) => e.type === 'tool_use').map((e) => e.part);
      const error = events.find((e) => e.type === 'error');
      return {
        session, ok: !error, models: [],
        said: error ? JSON.stringify(error.error ?? error).slice(0, 600) : (events.findLast((e) => e.type === 'text')?.part.text ?? ''),
        airspace: tools.filter((t) => t.tool.startsWith('airspace_')).map((t) => call(t.tool, t.state.output ?? '', t.state.status === 'error' ? t.state.error : undefined)).filter(Boolean),
        paths: tools.filter((t) => t.state.status !== 'error').flatMap((t) => pathsIn(t.state.input)),
        denied: tools.filter((t) => t.state.status === 'error' && /rule which prevents/.test(t.state.error ?? '')).map((t) => t.state.input?.command ?? t.tool),
      };
    },
  },

  /** Not tried yet. Needs `codex mcp add airspace` and a sign-in first. Docs do not say how it approves tools here. */
  codex: {
    name: 'Codex',
    outsideModel: true,
    shell: true,
    command({ airspace, session, model }) {
      return {
        bin: 'codex',
        args: [
          'exec', '--json', '--sandbox', 'workspace-write', ...(model ? ['--model', model] : []),
          ...(airspace ? [] : ['--ignore-user-config']),
          ...(session ? ['resume', session] : []), '-',
        ],
      };
    },
    read(events) {
      const session = events.find((e) => e.type === 'thread.started')?.thread_id;
      if (!session) return undefined;
      const items = events.filter((e) => e.type === 'item.completed').map((e) => e.item);
      const failed = events.find((e) => e.type === 'turn.failed' || e.type === 'error');
      return {
        session, ok: !failed, models: [],
        said: failed ? (failed.error?.message ?? failed.message) : (items.findLast((i) => i.type === 'agent_message')?.text ?? ''),
        airspace: items.filter((i) => i.type === 'mcp_tool_call' && i.server === 'airspace').map((i) => call(i.tool, textOf(i.result?.content), i.error?.message)).filter(Boolean),
        paths: items.filter((i) => i.type === 'command_execution').flatMap((i) => pathsIn({ command: i.command })),
        denied: [],
      };
    },
  },
};
