# Testing

## Automatic

`npm run verify` runs all of these. State on December 17, 2026: 53 tests pass, proof holds.

| File | Covers |
|---|---|
| `tests/engine.test.ts` | Every verdict rule, right of way, agreements, landing check |
| `tests/contracts.test.ts` | Contract names, limits, hidden characters |
| `tests/scan.test.ts` | Scanner: signatures, renames, imports |
| `tests/service.test.ts` | The whole demo story, hidden work items, permissions |
| `tests/store.test.ts` | Four writers at the same instant, nothing lost |
| `demo/proof.mjs` | Real git branches, merges and tests |

Also checked on December 17, outside `verify`: the manifest passes the Forge CLI 16.2.0 schema, and Forge's own bundler builds the backend and both screens.

On December 17 the app was also deployed to development and installed on a live site.

**Not tested yet:** using it on the live site. That is the first job on Friday.

## By hand, on a live site

Run before recording and again on a fresh site before submitting.

| # | Do | Expect |
|---|---|---|
| 1 | Open Airspace on an empty site | A helpful empty screen, no error |
| 2 | Load sample data | SAMPLE-12 hold, SAMPLE-14 caution, one agreement card |
| 3 | Accept the agreement | Both become clear |
| 4 | Load sample data again, then Reject | SAMPLE-12 stays on hold |
| 5 | Ask the Rovo agent "Why is SAMPLE-12 on hold?" and name the repository `sample/payments` | It names SAMPLE-14 and `calculateRefund` |
| 6 | File a plan from Claude Code, then from Codex | The second gets a hold |
| 7 | Open the panel on a work item with a plan, and on one without | Correct verdict; a friendly message |
| 8 | Sign in as a user who cannot see one work item | Its key appears nowhere |
| 9 | Dark mode, and a narrow window | Everything readable |

## Real agent trial

This gives the video its honest number.

Who runs what, and the checklist: [crew section of the master plan](../../PLAN.md#5-the-real-multi-agent-system).

1. Make a fresh copy of `demo/base`, outside this repository. Commit it.
2. Without Airspace: start one agent on PAY-12 and one on PAY-14 at the same time, each in its own worktree. Use two Claude Code sessions, or Claude Code and Codex. Give them only the task text.
3. Merge. Run all tests. Write down the result.
4. Repeat with the Airspace MCP server and the skill.
5. Do each version at least 5 times. Record **every** run in `docs/trial-results.md`, with the agents used, including ones that go against us.

Task text:

- **PAY-12:** "Support partial refunds. `calculateRefund` must take an options object with amount and reason, and reject an empty reason. Update its tests."
- **PAY-14:** "Add `totalRefunded(requests)` in `src/reports/refunds.ts`. It must add up refunds using `calculateRefund`. Add a test."

Say the sample is small and the tasks were designed to clash. Never present the result as a general rate.
