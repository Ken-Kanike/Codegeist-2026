# Dhruv's report

**December 19, 2026 · Windows PowerShell · Airspace revision `3634830`**

Local verification passed. The most important open question is whether a judge can install the release and complete the Jira tour on a fresh site. The earlier screenshots show the development build. The release has not been verified here.

## 1. What I understood

Two agents can change different files and still break one another's work. Airspace compares their plans in Jira before they edit. If they disagree about a shared contract, a person can approve the exact new shape. The landing check then compares the implementation to that promise.

1. Git can combine edits to the refund function and the report without noticing that the report still passes a number where the function expects options.
2. Clear means the plan can proceed. Caution flags a dependency to review. Hold means resolve the conflict first. Even a clear plan may need to wait for its dependency to land.
3. Only a person accepts the agreement in Jira. The proposing agent cannot approve a change on behalf of the affected people.
4. The landing check compares the scanned changes with the plan and any accepted agreement. A missing scan leaves the result unverified.
5. The scanner reads source locally. Contract names, paths and signatures can be shared with Airspace. A developer should review those details before sharing.

The [website](https://ken-kanike.github.io/Airspace/) and [public README](https://github.com/Ken-Kanike/Airspace) were reachable. The README directs judges to the submission for installation. The overview captions were reviewed. Full video playback and a physical phone review remain open.

## 2. What worked and what did not

| Part | Step | Result |
|---|---|---|
| 2 | Local verification | All 151 tests passed and the proof ended with “Proof holds.” See the Windows workaround below. |
| 2 | Install the released scanner | Passed. The command list opened. |
| 2 | Rehearse the merge and inspect the diff | Both branches passed separately. Git merged cleanly. One merged report test failed. The scanner identified TS2345 in `src/reports/refunds.ts`. The diff showed the change from a number to RefundOptions. |
| 3 | Judges' install link | Pending site choice. No installation removed. |
| 3 | Sample data and Accept | Development screenshots show hold and caution, then both clear. Repeat on the released build and confirm the order reverses. |
| 3 | Reject keeps the hold | Pending live release check. |
| 3 | Rovo explains the hold | Pending live release check. |
| 3 | Dark mode and narrow window | Pending in Jira. Desktop and narrow previews of the browser demo cover a different surface. |
| 4 | Tools enabled and Codex connected | Five development tools available. A read of `sample/payments` returned empty plans and agreements. Reconnect after installing the release. |
| 4 | Steps 1–4, proposal and human decision | Pending two test work items and a person to accept. |
| 4 | Step 5, dependent plan waits | Pending live run. |
| 4 | Step 6, mismatch refused | Pending live run. |
| 4 | Steps 7–8, corrected plans land | Pending live run and history and panel checks. |
| 5 | Two owners and hidden work item | With Junaid on his site. Confirm the hidden key never appears. |
| 5 | Codex and Claude Code | With Junaid. A read-only connection does not establish a successful joint run. |
| 5 | Another client | VS Code accepted an isolated HTTP configuration. Authentication and a tool call remain unverified. Cursor was absent. |
| 5 | Firefox or Safari | Pending. Safari requires a suitable device. |
| 5 | Website and public README on a real phone | Pending. |
| 5 | Keyboard-only Jira navigation | Pending. |
| 5 | TypeScript and Python | The released scanner mapped three tracked files successfully. These are project files, not independent external repositories. |

**Judge tour time:** No release timing yet. Start timing at the install link and stop when history shows the accepted agreement. Follow the [judge instructions](airspace/docs/07-judge-instructions.md).

### Additional checks

Run these in PowerShell at the repository root with the released scanner installed. The Python files are read as source. The video scripts do not run.

| Command | Exports found |
|---|---:|
| `airspace map airspace/src/core/engine.ts` | 14 |
| `airspace map video/make.py` | 6 |
| `airspace map video/pictures.py` | 4 |

The following checks used the local plan engine in memory. No Jira records were created. The first verdict belongs to the first plan.

| Input | Observed result |
|---|---|
| Two writers change the same function at the same timestamp | caution, hold |
| Caller plus a new optional parameter | caution, caution |
| Caller plus a new required parameter | caution, hold |
| Required parameter on a function with a 170-character name | caution, hold |

## 3. Problems I found

### Windows repository and temporary files on different drives

With the repository on D: and the default temporary folder on C:, five crew tests failed with missing result files. A direct run reported that the folder must be outside the repository. The check in [crew.mjs](airspace/demo/crew.mjs#L150) expects a relative path starting with two dots. Windows returns an absolute path across drives.

Setting TEMP and TMP for the verification process to a sibling folder on D: allowed all 151 tests to pass. Please consider a regression test covering a different drive, a sibling directory and a directory inside the repository. This report does not change the runner.

### A valid typo can split the board

The parser normalized `Demo/Payments.git` to `demo/payments` and rejected a space. It also accepted `demo/paymetns` as a distinct valid name. That is valid syntax but could explain an unexpectedly empty board. Show the repository name in the test prompt and ask the tester to compare it to Jira before filing again.

### Installation and handoff

The existing development installation can prevent a fresh installation. Confirm the test site with Junaid before removing anything. Preserve needed test plans. This report consolidates the earlier private testing notes outside the public app export.

### Release checklist

- [ ] Check the empty page, then load sample data. Expect SAMPLE-14 before SAMPLE-12.
- [ ] Have a person accept. Confirm both plans clear and SAMPLE-12 comes first.
- [ ] Reload and reject. Confirm SAMPLE-12 stays on hold and Rovo explains why.
- [ ] Check the dependency diagram, history and work item panel in dark mode, a narrow window and with keyboard navigation.
- [ ] Reconnect Codex and run the eight steps in [Part 4](DHRUV.md#part-4-test-it-with-codex) with two real test work items.

## 4. What a judge might ask

- How do I know the landing check ran? Show a failed scan comparison and the corrected result. Label unverified work clearly.
- Can I reproduce the reported results? Link the [trial log](airspace/docs/trial-results.md), including unfinished runs. The tasks were deliberately designed to clash.
- What if someone never files a plan? The optional reminder is advisory and only observes its own session.

## 5. My ideas

| Idea | Who benefits | Before Monday? |
|---|---|---|
| Confirm the release install and time the tour | Judges and first-time admins | First priority |
| Let visitors try an incorrect signature, then repair it in the browser demo | Judges without Jira access | If the release path works and Junaid agrees |
| Show expected and actual shapes together in Jira | Reviewers investigating a refusal | Later, after a visibility and retention review |
| Preview undeclared changes locally before landing | Agents and developers | Later |

The [competitor comparison](research/08-gaps-and-ideas.md#competitor-notes) explains the trade-offs. The combined review branch adds the [browser demo](airspace/site/demo.html), [proof page](airspace/docs/proof.md), [client guide](airspace/docs/more-tools.md), [reminder](airspace/cli/README.md#optional-claude-code-plan-reminder) and [dependency diagram](airspace/src/frontend/hold-picture.tsx) to the base revision above. These additions still need live review before release.

## 6. If I could change only one thing

Make the first run reproducible. Confirm a fresh installation, load the sample, show why the work is held, then let a person accept and see the landing order reverse. Record the actual time and the first confusing step.

