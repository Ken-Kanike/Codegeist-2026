# Build plan

> The order of work changed on December 18. The [master plan](../../PLAN.md#8-schedule) has the current schedule. The day tables below are the older plan, kept for the live checks and their results.

The goal and the status checklist are in the [master plan](../../PLAN.md). This page holds the task details.

Closes Tuesday, December 22, 2026, 20:00 UTC. Build Friday to Sunday, submit Monday, keep Tuesday spare.

## Update: December 18

- Dhruv's pull request 1 is merged: page tasks 1 to 7, the panel and the agent setup tab. Looks in light and dark mode, a narrow window and keyboard use are still to check in Jira.
- The problem found on December 17 is fixed with tests: a plan cannot land while a proposal on something it relies on is undecided. Still to confirm in a crew run.
- The page now refreshes without flicker, and the panel shows landed work as landed.
- New since then: compatible changes, landing order, merge rehearsal, Python, the pull request check, the scanner package, the agent runner and the logo. The master plan lists what is proven and what is not.
- Later the same day: a person can withdraw a stuck plan, the page names work that waits for Accept or Reject, a harmless promise needs a scan before it lands, and both screens have automatic tests against the real backend.
- Live on December 18, in `test/live-dec18`: a compatible change got a caution, a scan that broke its harmless promise did not land, and landing was blocked while a proposal was open.

## Where we stopped: December 17, end of day

**Done:** setup, live checks 1, 2, 3, 4, 6 and 9, two fixes (no account ids in replies, an honest message when a plan lands without a scan), the text for the "Connect your agent" tab, and a draft of the judge instructions. The development version on Junaid's site has both fixes.

**Dhruv:** invited. His steps are in [DHRUV.md](../../DHRUV.md). **Everything with Codex is his part.** Junaid uses Claude Code only.

**Late on December 17, a first try of the agent crew** (two Claude Code sessions, Sonnet, demo code only):

- Without Airspace, 5 runs: every time both agents passed their own tests, git merged cleanly, and the merged tests failed.
- With Airspace, 3 runs started: one agent went on hold and proposed an agreement every time. No agreement was accepted yet, so no run is finished.
- **Problem found:** in 2 of those 3 runs, the agent with right of way landed code that uses the old shape, while the other was still on hold. If the new shape is accepted afterwards, the landed code breaks. Decide first whether a plan may land while an open proposal touches what it relies on. Any rule change needs a test.
- Landing check on the live site: a plan on hold was refused, and real scans landed. Comparing a scan with an accepted agreement is still to do.

The raw runs are on Junaid's computer in `Desktop/Codegeist Main/airspace-crew-runs`. These test plans expire after 8 hours, so start the runs with Airspace again.

**Next session, in this order:**

| # | Who | Do | Needs Dhruv |
|---|---|---|---|
| 1 | Claude | Run `git pull`. Read Dhruv's messages and pull requests. Review each one: only his paths, and `npm run verify` passes. Junaid merges | His pull requests |
| 2 | Junaid | Optional: in Jira, open Platform Development > Airspace, choose `trial/payments`, press **Accept**. Plans expire after 8 hours, so the card may be gone | No |
| 3 | Claude and Junaid | Finish the landing check: file again, Junaid accepts, then send one scan that keeps the agreement and one that breaks it. Then fix the problem found above | No |
| 4 | Claude and Junaid | Prepare live checks 5 and 8: a plan for `PLAT-1`, and a work item in a space that Dhruv cannot open | No |
| 5 | Junaid and Dhruv | Run live checks 5 and 8 ([steps](../../DHRUV.md#two-checks-that-need-you-as-the-second-person)) | Yes |
| 6 | Junaid and Dhruv | Run the full story once, Claude Code against Codex (dropped on December 20) | Yes |
| 7 | Both | Real agent trial (task 12), as in the [crew section](../../PLAN.md#5-the-real-multi-agent-system). Junaid starts alone with two Claude Code sessions. The run with Codex needs Dhruv | Only for Codex |
| 8 | Junaid | Decide how to share the code (task 18). Outside users also need the scanner, which exists only in this private repository. Without it, landing checks stay "not verified" | No |

**Not proven yet:** Codex and Cursor connections, two different users, hidden work items, tool names in production, a landing check against an accepted agreement on a live site.

## Friday, December 18: prove it works live

The biggest unknown is the live platform, so it comes first. **No new features until checks 1 to 5 pass.**

### Junaid

| # | Task | Done when |
|---|---|---|
| 1 | Atlassian account, Forge CLI, `forge login`, `forge site provision` ([steps](../../research/04-setup-guide.md)) | Done Dec 17 |
| 2 | `forge register airspace`, then commit the new app id in `manifest.yml` | Done Dec 17 |
| 3 | `forge deploy`, `forge install --demo-site` | Done Dec 17 (development) |
| 4 | Add Dhruv in the developer console, role **Developer** | He can deploy |
| 5 | Run the live checks below and note each result here | All have a result |

### Live checks

| # | Check | If it fails |
|---|---|---|
| 1 | `forge lint` passes after login. **Passed Dec 17, no issues** | Fix what it names |
| 2 | Load sample data, accept, both clear. **Passed Dec 17** | `forge logs` |
| 3 | The Rovo agent answers about `sample/payments`. **Passed Dec 17** | Check the repository name is in the question, then the agent prompt |
| 4 | Claude Code connects to `https://mcp.atlassian.com/forge/<appId>` and `file-plan` works. **Passed Dec 17:** `list-plans`, `file-plan` and `check-plan` all answered | Tools must be switched on first: Atlassian Administration > Apps > Sites > (site) > Connected apps |
| 5 | Two different users get two different owners. The account id must arrive through MCP. **Half done Dec 17:** an id arrives, still to test with a second user | Look at the real shape of `context` and fix `accountOf` in `src/index.ts` |
| 6 | `app.rovo` in the manifest, required from January 5, 2027. **Passed Dec 17: lint and deploy accept it once the app is registered** | Nothing left to do |
| 7 | File two clashing plans at the same moment from two terminals. **Dec 17:** 4 of 4 tries correct, with plans filed 0.2 to 0.8 seconds apart. One plan went on hold each time and none was lost. We could not see whether the retry ran | Check the error Forge returns and adjust the retry in `src/store.ts` |
| 8 | A user without access to a work item never sees its key | Fix before anything else |
| 9 | The panel shows on a work item. **Passed Dec 17** | Look at the context in `panel.tsx` |

### Dhruv

[DHRUV.md](../../DHRUV.md) sections 1 to 5, page tasks 1 to 3, logo.

## Saturday, December 19: make it good

| # | Who | Task | Done when |
|---|---|---|---|
| 6 | Junaid | Fix everything Friday found, each with a test | Checks pass again |
| 7 | Junaid | Use Airspace on this repository while both work | Real problems noted and fixed |
| 8 | Junaid | Final text for the "Connect your agent" tab | Written Dec 17, in the [frontend guide](04-frontend-guide.md). Codex and Cursor still to test |
| 9 | Junaid | Tune the tool descriptions, skill and agent prompt using real runs | Agents call `file-plan` without being told, in most tries. First try on Dec 17 worked: Claude Code with the skill filed a plan, stopped on hold and proposed an agreement |
| 10 | Dhruv | Page tasks 4 to 7, then the panel | Merged |
| 11 | Dhruv | Video script rehearsed once, problems noted | Notes shared |

## Sunday, December 20: prove it and record

| # | Who | Task | Done when |
|---|---|---|---|
| 12 | Junaid | Real agent trial, as in [testing](05-testing.md) | `docs/trial-results.md` lists every run |
| 13 | Junaid | Deploy to production, set distribution to **Sharing** | Link copied |
| 14 | Junaid | Testing instructions for judges: one path without AI tools, one with | [Draft](07-judge-instructions.md) written Dec 17. Install link missing |
| 15 | Dhruv | Install from the link on his own site and follow those instructions | No help needed |
| 16 | Both | Record. Claude Code on Junaid's side, Codex on Dhruv's | Raw footage saved twice |
| 17 | Both | **Freeze the code at the end of the day** | Only bug fixes after this |

## Monday, December 21: submit

| # | Who | Task |
|---|---|---|
| 18 | Junaid | Decide how judges see the code. `research/` has frank notes about rivals, and git history keeps them even after deletion. Simplest: publish a new public repository with only the contents of `airspace/` |
| 19 | Dhruv | The [video](https://youtu.be/gtmeWq_wriE) is public already. Fill in Devpost |
| 20 | Both | Go through the final checks in [video and submission](06-video-and-submission.md). **Submit** |
| 21 | Junaid | Post a build write-up in the Atlassian developer community. |

## If time runs short, drop in this order

1. The full trial. Then show one real run and call it one run

Never drop: the live checks, sample data, accept and reject, the landing check, testing on a clean site.

## Risks

| Risk | Sign | Answer |
|---|---|---|
| MCP sign-in fails from outside tools | Check 4 fails | Show Rovo and the Jira page. Report the bug publicly with steps |
| Agents name the same thing differently | Two plans that should clash do not | Skill says to use the scanner. Same name in another file already gives a caution |
| Agents ignore the tool | No plan filed | Project instruction file tells them to. Say openly that we guide, not force |
| A rival adds the same idea | Their repository changes | Our lead is the agreement, the landing check and reproducible proof |
| Forge site not available | `forge site provision` finds none | Retry later, or use a free developer site |

## AI and cost

The app needs **no AI key and costs nothing** at our scale.

| Need | We use |
|---|---|
| Verdicts | Our own rules |
| Explaining in Jira | Rovo, included in the test site |
| Coding agents in the demo | Claude Code (Junaid) and Codex (Dhruv), already paid for |
| Forge LLMs | Not used. No free amount, and no hackathon credits |
| Groq or Gemini free keys | Not needed. Spare option for extra trial runs on your own machine, never inside the app |
