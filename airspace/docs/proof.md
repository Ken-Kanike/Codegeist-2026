# Airspace proof and evidence

Two branches passed their own tests. Git merged them cleanly. The merged report failed because it passed a number to a function that now expected refund options. [See the failed test](../media/1-without-airspace.png) or [reproduce the merge](#reproduce-the-merge).

## What changed in Jira

On December 20, 2026, Claude Code filed two plans on a development site. PLAT-1 relied on the refund function. PLAT-2 wanted to change it, and proposed the new shape. Then a person pressed **Accept**. [Live test record](05-testing.md#checked-on-a-live-site)

| Before the decision | After a person accepted |
|---|---|
| [![Jira shows the refund change on hold](../media/2-hold-in-jira.png)](../media/2-hold-in-jira.png) | [![Jira shows both plans clear after acceptance](../media/3-accepted.png)](../media/3-accepted.png) |
| PLAT-1 had caution. PLAT-2 was on hold. PLAT-1 came first. | Both plans were clear. PLAT-2 had to land first, so that PLAT-1 could use the new function. |

## Live checks

Dates show when the team recorded each check. All dates are in December 2026. A text link opens the written record when no separate picture is available.

| Date | Action | Observed result | Evidence |
|---|---|---|---|
| 17 | Run Forge lint and deploy after registration | Lint reported no issues. Both accepted `app.rovo`. | [Forge checks](05-testing.md#recorded-checks) |
| 17 | Load sample data and accept | Both plans cleared. | [Initial sample check](05-testing.md#recorded-checks) |
| 17 | Deploy and install the development build | The app installed on a live site. | [Installation record](05-testing.md#automatic) |
| 17 | Open a Jira work item and ask Rovo about a hold | The panel appeared and Rovo explained the hold. | [Panel and Rovo](05-testing.md#recorded-checks) |
| 17 | List, file and check plans from Claude Code, then propose an agreement | All four tools responded. The replies checked contained no account IDs. | [Tool checks](05-testing.md#recorded-checks) |
| 17 | Give an agent a coding task | It filed a plan, stopped on hold and proposed an agreement. | [Agent behavior](05-testing.md#recorded-checks) |
| 17 | File two conflicting plans within a second | Exactly one went on hold in each of four attempts. | [Concurrent filing](05-testing.md#recorded-checks) |
| 18 | Connect Codex | Codex read plans. | [Connection check](05-testing.md#recorded-checks) |
| 18 | Try a compatible edit, then break a compatibility promise | The edit received caution. The broken promise blocked landing. | [Compatibility check](05-testing.md#recorded-checks) |
| 18 | Load sample plans, accept and inspect the history | Both plans cleared, the order reversed and the history showed the decision. | [History](05-testing.md#checked-on-a-live-site) |
| 18 | Open Rovo from all three buttons | The agent answered about the selected repository. | [Rovo checks](05-testing.md#checked-on-a-live-site) |
| 18 | Withdraw a plan from its work item | The plan disappeared. | [Withdrawal](05-testing.md#checked-on-a-live-site) |
| 18 | Check the icon, dark mode, a narrow window and keyboard navigation | The icon appeared, text remained readable and every button was reachable. | [Icon](05-testing.md#recorded-checks) · [Display and keyboard](05-testing.md#checked-on-a-live-site) |
| 18 | Call `finish-plan` with a broken promise, then the agreed shape | Airspace refused the mismatch, made the dependent plan wait and allowed the corrected work to land. | [Landing check](05-testing.md#checked-on-a-live-site) |
| 18 | Rename a function on a GitHub pull request without updating callers | The check failed and named affected callers. | [Check output](../media/6-pull-request-check.png) |
| 18 | Run two agents, then three, with a person accepting | Both runs merged cleanly and passed the merged tests. | [Runs with-14 and with-15](trial-results.md) · [Human decision](05-testing.md#checked-on-a-live-site) |
| 18 | Install version 1.0.0 from a fresh clone and repeat on GitHub Linux | Both passed 148 tests and the merge proof. | [Release checks](05-testing.md#release-checks) |
| 18 | Install the released scanner and open the website links | All four scanner commands worked and the links opened. | [Release checks](05-testing.md#release-checks) |
| 20 | Land code that breaks an accepted agreement, then the right code | The first try was refused, with both shapes on the page. Then both plans landed. | [Refused in Jira](../media/8-refused-in-jira.png) · [Record](05-testing.md#checked-on-a-live-site) |
| 20 | Reject an agreement | The plan stayed on hold. | [Record](05-testing.md#checked-on-a-live-site) |
| 20 | Ask the Rovo agent "What is in progress in our repository?" | It made up repository names. Fixed the same day. Asked again in Rovo chat, it named both real repositories and all five work items. | [Answer](../media/rovo-board.png) · [Agent check](05-testing.md#the-rovo-agent) |
| 20 | Ask the Rovo agent to accept an agreement | It refused, and named the page where a person decides. | [Answer](../media/rovo-refuse.png) · [Agent check](05-testing.md#the-rovo-agent) |
| 20 | Plant 24 mistakes in the code, one at a time | The tests caught 18 at first. After six missing security tests were written, they caught all of them, and one more. | [Security check](05-testing.md#security) |
| 20 | Report stored account ids to Atlassian | Atlassian accepted the report. | [Record](05-testing.md#checked-on-a-live-site) |

## Real agent trials

The [run log](trial-results.md) covers December 17–18, 2026. The sample was small and the tasks were designed to clash. These counts do not estimate a general success rate.

| Setup | Finished runs passing merged tests | Unfinished | Evidence |
|---|---:|---:|---|
| Without Airspace | 0 of 7 | 1 | [Failing merge](../media/1-without-airspace.png) · [Run log](trial-results.md) |
| With Airspace | 7 of 8 | 7 | [Two agents](../media/4-agents-with-airspace.png) · [Three agents](../media/7-three-agents.png) · [Run log](trial-results.md) |

**One coordinated merge still failed.** In [with-9](trial-results.md), a caller landed against the old signature before the proposal arrived. The team changed the landing rule. The later run `with-13` passed. The original failure stays in the count.

## Reproduce the merge

From the `airspace` app directory, run `npm run proof`. The [proof script](../demo/proof.mjs) creates real Git branches. Compare the merged tests in both rows. The uncoordinated merge should fail and the coordinated merge should pass. A successful demonstration ends with **Proof holds.**

## Still open

The [live checklist](05-testing.md#checked-on-a-live-site) leaves hidden work items across two accounts unverified on a live site. Automatic tests cover them. On December 21, 2026, the released version 1.1.4 was installed from the public install link on a teammate's site, after removing the development build. Sample data, the verdicts, the contract comparison and the landing order worked. Codex connected and read plans. A full run with Claude Code and Codex together was not done.
