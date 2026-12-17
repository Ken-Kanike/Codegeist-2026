@AGENTS.md

# Claude Code: Junaid's side

- You own the core, the MCP tools, the Rovo agent, the Forge configuration and releases.
- The ordered task list is `airspace/docs/03-build-plan.md`. Tick items there as they are finished and verified.
- Read `airspace/docs/02-architecture.md` before changing `airspace/src/core/`.
- Do not redesign screens. If a screen needs new data, add it to the backend and update the table in `airspace/docs/04-frontend-guide.md`.
- `forge login`, `forge register` and anything that asks for a token are run by Junaid, not by you.
- Ask before `forge deploy -e production`, before changing distribution, and before pushing.
