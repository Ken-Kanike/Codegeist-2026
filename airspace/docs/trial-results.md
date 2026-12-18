# Trial results

Real AI agents, the same tasks, with and without Airspace. Made by `node demo/crew.mjs summary`. Do not edit by hand.

**Read this first.** The sample is small, and the tasks were designed to clash. This is not a general rate.

- Without Airspace: 0 of 7 finished runs passed all tests after the merge. 1 more did not finish.
- With Airspace: 7 of 8 finished runs passed all tests after the merge. 7 more did not finish.

| Run | Airspace | Agents | Start | Date | Passed alone | Merge | Merged tests |
|---|---|---|---|---|---|---|---|
| without-1 | Without | Claude Code, Claude Code | together | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-2 | Without | Claude Code, Claude Code | together | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-3 | Without | Claude Code, Claude Code | together | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-4 | Without | Claude Code, Claude Code | together | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-5 | Without | Claude Code, Claude Code | together | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-6 | Without | Claude Code, Claude Code, OpenCode | together | 2026-12-18 |  |  | not finished |
| without-7 | Without | Claude Code, Claude Code, Claude Code | together | 2026-12-18 | 3 of 3 | clean | **fail** |
| without-8 | Without | Claude Code, Claude Code | together | 2026-12-18 | 2 of 2 | clean | **fail** |
| with-1 | With | Claude Code, Claude Code | together | 2026-12-17 |  |  | not finished |
| with-2 | With | Claude Code, Claude Code | together | 2026-12-17 |  |  | not finished |
| with-3 | With | Claude Code, Claude Code | together | 2026-12-17 |  |  | not finished |
| with-4 | With | Claude Code, Claude Code | together | unknown |  |  | not finished |
| with-5 | With | Claude Code, Claude Code | together | 2026-12-18 | 2 of 2 | clean | pass |
| with-6 | With | Claude Code, Claude Code | together | 2026-12-18 | 2 of 2 | clean | pass |
| with-7 | With | Claude Code, Claude Code, Claude Code | together | 2026-12-18 | 3 of 3 | clean | pass |
| with-8 | With | Claude Code, Claude Code | together | 2026-12-18 | 2 of 2 | clean | pass |
| with-9 | With | Claude Code, Claude Code | change later | 2026-12-18 | 2 of 2 | clean | **fail** |
| with-10 | With | Claude Code, Claude Code | change later | 2026-12-18 |  |  | not finished |
| with-11 | With | Claude Code, Claude Code | change later | 2026-12-18 |  |  | not finished |
| with-12 | With | Claude Code, Claude Code | change later | 2026-12-18 |  |  | not finished |
| with-13 | With | Claude Code, Claude Code | change later | 2026-12-18 | 2 of 2 | clean | pass |
| with-14 | With | Claude Code, Claude Code | change later | 2026-12-18 | 2 of 2 | clean | pass |
| with-15 | With | Claude Code, Claude Code, Claude Code | change later | 2026-12-18 | 3 of 3 | clean | pass |

**Notes**

- with-10: Agents could not finish. The landing check called a correct change broken, because the scanner ends a type with ";" and the accepted shape did not. Both mistakes were ours and were fixed afterwards on December 18.
- with-11: Agents could not finish. The landing check called a correct change broken, because the scanner ends a type with ";" and the accepted shape did not. Both mistakes were ours and were fixed afterwards on December 18.
- with-12: Agents could not finish. The landing check called a correct change broken, because the scanner ends a type with ";" and the accepted shape did not. PLAT-1 also landed too early, because a remark behind a contract name hid the link between the two plans. Both mistakes were ours and were fixed afterwards on December 18.
- with-9: Both agents landed, and the merged tests failed. PLAT-1 landed code for the old shape just before PLAT-2 proposed the new one, and Airspace did not tell PLAT-2 about it. Fixed afterwards on December 18: a breaking change no longer lands until it takes on the landed code that uses it. The run still counts.
- without-6: PLAT-3 (OpenCode) did not do its task. It started in the wrong folder because of a mistake in the runner, fixed on December 18. So the run does not count.

"Change later" means that the agent that changes the shared function started 10 seconds after the others.

With Airspace, "passed alone" is measured when a work item lands. Work that waited already contains the change it waited for.
