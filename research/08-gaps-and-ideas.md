# Gaps and ideas: what rivals have, and what we could build

A draft for Dhruv to check, correct and build on ([guide](../DHRUV.md#part-7-look-at-the-competitors)). Background: [rivals and angle](06-rivals-and-angle.md).

Based on public READMEs. The first rival was read again on December 18, 2026. The others are from December 17. We have not tested any of their apps.

## What they have and we do not

| What | Who has it | Do we need it? |
|---|---|---|
| A demo in the browser, with no install and no Jira | Chantiers en collision | **Yes.** It is the easiest way for a judge to understand us |
| Hooks that notice every file an agent edits, even if the agent says nothing | Chantiers en collision | **Maybe.** Our biggest limit is an agent that never files a plan |
| Tested setups for more tools: OpenCode, and a watcher for any editor | Chantiers en collision | **Maybe.** We tested Claude Code and Codex |
| A page that lists live proofs with dates | Chantiers en collision | **Yes, small.** We have the results, but not on one page |
| A map of the work in Jira | Chantiers en collision | **Maybe.** Only if it explains a hold better than our list |
| Templates for GitLab and Bitbucket pipelines | Chantiers en collision | Later |
| Breaking changes in OpenAPI files | Blast Radius | Later. We declare APIs by hand |
| 16 MCP tools | Chantiers en collision | **No.** Five tools are easier for an agent to use well |

## What we have and they do not show

| What | Why it matters |
|---|---|
| A hold for a break with no shared file | Chantiers en collision lists this case as work for after the contest |
| An agreement on the exact new shape, accepted by a person | Both agents can go on working |
| A landing check of the real code against the agreement | A promise is worth something only if it is checked |
| `rehearse`: a real merge in a throwaway copy | Finds what breaks only in the combination |
| Published runs with real agents, including the bad ones | Nobody has to believe us |

Chantiers en collision had no public push after November 14, 2026. Look again on Sunday, December 20.

## Ideas to build, best first

Each one fits on its own branch. Take one, finish it, then take the next.

| # | Idea | Branch | Where | Finished when |
|---|---|---|---|---|
| 1 | **Try it in the browser.** A page where you choose two plans and see the verdict, press Accept, and see the landing order change. It uses the real rules from `src/core/`, not a copy | `dhruv/browser-demo` | `airspace/site/` | It works on a phone, sends nothing anywhere, and gives the same verdicts as the app |
| 2 | **Proof page.** One page with every live check: date, what we did, what happened, picture | `dhruv/proof-page` | `airspace/docs/` | Every line links to a result that exists |
| 3 | **More tools.** Try Cursor and one other MCP tool, and write down the exact steps | `dhruv/more-tools` | `airspace/docs/` | Someone else can follow the steps. A tool that does not work is also a result |
| 4 | **Reminder for agents.** A hook for Claude Code that warns when an agent edits code and has not filed a plan | `dhruv/plan-reminder` | `airspace/skills/`, `airspace/cli/` | It warns only, never blocks, and can be switched off |
| 5 | **Picture of a hold.** In the Jira page, show which plan changes a contract and which plans rely on it | `dhruv/hold-picture` | `airspace/src/frontend/` | Clear in light and dark mode, with UI Kit only |

Ask Junaid before you start 4 or 5. They touch parts he may be changing.

## Competitor notes

Dhruv fills this in.

| Project | Link | Newest change | What it does better than us | What it misses | Should we act before Monday? |
|---|---|---|---|---|---|
| Chantiers en collision | https://github.com/Tradoooo/chantiers-en-collision | | | | |
| Blast Radius | https://github.com/venkatarohithpesala/blast-radius | | | | |
| Lanemate | https://github.com/lxcky77/Lanemate | | | | |
| Contrail | https://github.com/mikey92/contrail | | | | |
| | | | | | |

**The three most important things we are missing:**

1.
2.
3.
