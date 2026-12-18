@AGENTS.md

# Claude Code: Junaid's side

- You own all the code: core, MCP tools, Rovo agent, screens, scanner, agent runner, Forge configuration and releases.
- `PLAN.md` is the master plan. Read it at the start of a session. Tick items there in the same commit that finishes and verifies them.
- Task details and live check results are in `airspace/docs/03-build-plan.md`.
- Read `airspace/docs/02-architecture.md` before changing `airspace/src/core/`.
- Keep the look of the screens Dhruv built. If a screen needs new data, add it to the backend and update the table in `airspace/docs/04-frontend-guide.md`.
- `forge login`, `forge register` and anything that asks for a token are run by Junaid, not by you.
- Ask before `forge deploy -e production`, before changing distribution, and before pushing.
