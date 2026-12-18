# Airspace frontend handoff

The complete frontend is on `dhruv/ui-polish`. Commit `86de48a` is the code deployed as **2.12.0** in Forge environment `dhruv`. This handoff is the only addition after that deployment.

## Review and merge

Review the [combined changes against main](https://github.com/Ken-Kanike/Codegeist-2026/compare/main...dhruv/ui-polish). The comparison includes the dashboard, work item panel and shared presentation components.

[DHRUV.md](../../DHRUV.md) calls for one PR per task. If Junaid agrees to a single review for this delivery, use one draft PR from `dhruv/ui-polish` into `main`. Attach current screenshots and have Junaid squash and merge after review. Skip separate merges of the earlier branches to avoid duplicate work. If separate reviews are required, use the task history below and check the final frontend against this branch.

The combined version includes integration edits, particularly the readable contract name in the agreement card. Tasks 5–7 also share the same page. The preview branch and the polish comparison base are intermediate snapshots.

## Setup and live checks

- Installed the locked dependencies, Forge CLI 16.2.0 and a separate Node 24.24.0 runtime for Forge. That runtime was installed under the Windows temporary directory. Check the active Node version before future deployments.
- Verified Forge sign-in and contributor access, provisioned the Jira demo site, created the `dhruv` environment and installed Airspace. The site reported an expiry date of March 18, 2027.
- Enabled MCP tools and connected Codex through Atlassian OAuth. A fresh Codex session called `list-plans_dhruv` for `sample/payments` and returned both sample plans as Clear after acceptance.
- Verified the sample flow in Jira during development. SAMPLE-12 was on Hold and SAMPLE-14 on Caution. After a person accepted the agreement, both were Clear.

## What shipped to the test site

| Work | Behaviour | Original branch and commit |
| --- | --- | --- |
| 1. Summary | Counts visible active plans, holds and proposed agreements. Landed plans are excluded from active totals. | `dhruv/summary-row` · `df3b71c` |
| 2. Agreement | Shows changing and dependent work items, previous and proposed shapes, the note and decision actions. | `dhruv/agreement-card` · `d6eb26c` |
| 3. Contracts | Shows symbols above paths and formats APIs, tables, events and wildcard exports. | `dhruv/readable-contracts` · `c71535b` |
| 4. Plan rows | Orders Hold, Caution, Clear and Landed. Shows the highest-priority brief and links real Jira keys. | `dhruv/plan-reasons` · `42a59d2` |
| 5. Board states | Adds empty and error states, sample labels, acceptance feedback and a route to agent setup. | `dhruv/board-states` · `d068fe4` |
| 6. Agent setup | Provides setup steps and snippets for Claude Code, Codex, Cursor and repository instructions. | `dhruv/connect-agent` · `3165acf` |
| 7. Refresh | Adds manual refresh and a 15-second timer, preserves the selected repository when available, skips busy requests and stops on unmount. | `dhruv/board-refresh` · `bda0b93` |
| Work item panel | Shows the verdict, next step, pending agreement notice, up to three findings and the remaining count. Distinguishes failed lookups from missing plans. | `dhruv/work-item-panel` · `b4fe811` |
| UI polish | Groups controls, compacts counters, highlights TypeScript signatures, labels Before and After, and shares verdict and contract formatting with the panel. | `dhruv/ui-polish` · `a564fbc`, `86de48a` |

All app changes are in [src/frontend](../src/frontend/). The frontend uses Forge UI Kit and displays verdicts supplied by the backend.

## Verification and remaining work

The deployed build passed typecheck, 53 tests, the Git merge proof and Forge lint. Focused local simulations covered contract labels, finding order and lookup failures, setup snippets, timer cleanup, busy refreshes and panel states. The simulations are separate from the repository test suite.

Before sign-off on 2.12.0, capture the following on the demo site.

1. Open the [dashboard](https://one-atlas-u9t4a.atlassian.net/jira/software/projects/PLAT/apps/eb2f16bb-7b70-4ad4-8b74-440f247c69a1/d52d61b3-35b6-4552-9a64-91188beb131a). Load sample data. Check the 2 / 1 / 1 counts and the Before and After signatures. Take a screenshot before accepting.
2. Accept with the keyboard. Check the success message, 2 / 0 / 0 counts and two Clear verdicts. Confirm refresh from a second session and inspect the connection instructions.
3. Open [PLAT-1](https://one-atlas-u9t4a.atlassian.net/browse/PLAT-1) and select Airspace from the work item apps. Check a real planned item and an unplanned item. Capture the panel. Repeat layout checks in light and dark mode at wide and narrow widths.
4. Coordinate the two-user ownership and hidden-item checks with Junaid, then rehearse the Codex and Claude Code story in section 7 of DHRUV.md. Cursor sign-in remains unverified.

The logo, recording, judge walkthrough and submission are separate outstanding deliverables. Junaid owns the shared status checklist and release.
