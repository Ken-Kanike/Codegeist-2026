# Trial results

Real AI agents, the same tasks, with and without Airspace. Made by `node demo/crew.mjs summary`. Do not edit by hand.

**Read this first.** The sample is small, and the tasks were designed to clash. This is not a general rate.

- Without Airspace: 0 of 6 finished runs passed all tests after the merge. 1 more did not finish.
- With Airspace: no finished runs yet. 4 did not finish.

| Run | Airspace | Agents | Date | Passed alone | Merge | Merged tests |
|---|---|---|---|---|---|---|
| without-1 | Without | Claude Code, Claude Code | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-2 | Without | Claude Code, Claude Code | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-3 | Without | Claude Code, Claude Code | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-4 | Without | Claude Code, Claude Code | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-5 | Without | Claude Code, Claude Code | 2026-12-17 | 2 of 2 | clean | **fail** |
| without-6 | Without | Claude Code, Claude Code, OpenCode | 2026-12-18 |  |  | not finished |
| without-7 | Without | Claude Code, Claude Code, Claude Code | 2026-12-18 | 3 of 3 | clean | **fail** |
| with-1 | With | Claude Code, Claude Code | 2026-12-17 |  |  | not finished |
| with-2 | With | Claude Code, Claude Code | 2026-12-17 |  |  | not finished |
| with-3 | With | Claude Code, Claude Code | 2026-12-17 |  |  | not finished |
| with-4 | With | Claude Code, Claude Code | unknown |  |  | not finished |

**Notes**

- without-6: PLAT-3 (OpenCode) did not do its task. It started in the wrong folder because of a mistake in the runner, fixed on December 18. So the run does not count.

With Airspace, "passed alone" is measured when a work item lands. Work that waited already contains the change it waited for.
