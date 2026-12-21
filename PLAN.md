# Airspace: master plan

This is the one page that keeps us on target: what we build, why, how, and what is done.
If another document disagrees with this page about the goal or the status, this page wins.

**Last updated:** December 21, 2026. **Submitted:** Monday, December 21, 2026. Every item below is finished.

**How to use the tick marks**

- `[x]` means finished **and** checked. Written but not checked stays `[ ]`.
- Whoever finishes an item ticks it in the same commit.
- A new idea goes into "Not building" or "Extras" first. It does not go straight into the code.

## How we finished

State: December 21, 2026. Airspace was submitted to Codegeist 2026. Finished work is in the [complete documentation](DOCUMENTATION.md). What we gave Devpost is in [submission](submission/form-answers.md).

Claude works through A without asking, then stops once at B. Nothing in production changes before B, and nothing public before C3.

### A. Claude, alone, in this order

| # | What | Done when |
|---|---|---|
| A1 | Merge pull request 3 | [x] On `main`, all tests pass |
| A2 | Agreement card: say again when hidden work is affected | [x] A test fails without the fix |
| A3 | Crew runner: accept a folder on another drive | [x] A test covers it |
| A4 | Tidy the scanner README and the guide for more tools | [x] Installing comes first, no notes about one computer |
| A5 | Browser demo: break the agreement, get refused, repair it, land in order | [x] Uses the real landing check, works on a phone |
| A6 | Jira: show the agreed and the actual shape when a landing is refused | [x] Tests pass, hidden work stays hidden |
| A7 | Link the demo and the proof page from the README and the judge instructions | [x] Every link works |
| A8 | Run everything again, push `main`, deploy to the development site | [x] `npm run verify` passes, Forge accepts it |
| A9 | Update the Devpost text, the documentation and the video script | [x] Only claims we may use |
| A10 | Prepare the release: version, public copy | [x] Waits on the branch `release/1.1.0` |

### B. Final testing, with Junaid

Junaid decided on December 20: production release yes, but only after everything else is finished. Permission `report:personal-data` yes. Better voice from Microsoft yes. The video and the submission come last.

| # | What | Who |
|---|---|---|
| B1 | [x] Test everything, look for bugs, loopholes and security problems, and fix them. Done on December 20 | Claude |
| B2 | [x] Final testing on the development site. Take new pictures of the changed agreement card | Junaid |
| B3 | [x] Rovo made up repository names when nobody named one. Airspace now tells it the real ones. Found by Junaid. The repeated check in Rovo chat on December 20 was right | Claude |

### C. After B, up to the submission

| # | What | Who |
|---|---|---|
| C1 | [x] Release to production: version 1.1.4 on December 20 | Claude |
| C2 | [x] Install from the judges' link on a site without Airspace. Done on December 21 with the released version: sample data, verdicts, dependency diagram, contract comparison and landing order all work | Dhruv |
| C3 | [x] Website: **ask Junaid first, he has changes.** Then add the official install link under "Get Airspace" | Claude |
| C4 | [x] Public README and judge instructions: the same link, the demo, the new pictures | Claude |
| C5 | [x] Copy code and documents into the `Airspace` folder next to this one, with `tools/publish.mjs`. Read the list of changes, commit, push, tag the new version | Claude |
| C6 | [x] Open the website, the demo, the install link, the README and the scanner download, and check that each one works | Claude |
| C7 | [x] Make the final video, with the better voice and the new pictures | Claude |
| C8 | [x] Video [public on YouTube](https://youtu.be/gtmeWq_wriE) since December 20. Devpost filled in on December 21 | Both |
| C9 | [x] Open every link, then submit. Submitted on December 21 | Junaid |

**Good to have, only if C is finished:** the two-person check with a hidden work item, Cursor, Firefox, a real phone. Codex together with Claude Code was dropped by Junaid on December 20.

### D. After the submission

The public version of this list, with more ideas, is [what comes next](airspace/FUTURE.md).

| # | What |
|---|---|
| D1 | **Agents agree with each other first.** The other agent answers "agree" or sends a counter-proposal, for 2 or 3 rounds at most. A person still accepts |
| D2 | Warn early when the code leaves the plan, before the landing check |
| D3 | Help agents split one piece of work into parts that do not clash |
| D4 | Look at the A2A protocol, if coding agents start to support it |
| D5 | Path aliases, more languages and OpenAPI in the scanner |
| D6 | Marketplace listing. It needs a billing account and a partner agreement, and switches the install link off |
| D7 | A write-up for the Atlassian developer community |

## 1. Our target

> **Airspace stops AI agents that work at the same time from breaking each other's work.**
> Agents agree before they build, and Airspace checks that the code kept the promise.

| | |
|---|---|
| What it is | An Atlassian Forge app for Jira |
| Contest | Codegeist 2026, Apps for Software Teams |
| Bonus prize | Best app with Atlassian MCP. Only one bonus is allowed, so we aim at this one |
| Our line | "Agree before you build" |
| Also a goal | Work good enough that Atlassian notices us |

**Ask this before any new work:** does it help show two agents avoiding a break they could not see? If not, we do not build it now.

## 2. The problem

Teams now run several AI agents at once. Each agent sees only its own task.

1. Agent A changes the function `calculateRefund`.
2. Agent B, at the same time, writes a report that calls the old version.
3. They edit different files. Both pass their own tests. Git merges them with no conflict.
4. The combined code is broken, and nothing warned anyone.

| Evidence | Source |
|---|---|
| When an agent used a function that was being changed elsewhere, 105 of 108 runs broke after a clean merge. These tasks were built to test exactly this | [Passes Alone, Fails Together](https://arxiv.org/abs/2609.25396) |
| Telling the agent about the other change fixed 89 of those 108 runs | Same study |
| Atlassian's own guide warns that agents without a coordinator start colliding | [Atlassian guide](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira) |
| We can show it ourselves with real git merges | `npm run proof` in `airspace/` |

Public claims must come from the list in [video and submission](airspace/docs/06-video-and-submission.md).

**Who has this problem:** developers who run several agents, and tech leads who must decide when work clashes.

## 3. Why us, when others work on this too

Most tools compare **files**. Our case has no shared file. We found one similar project that compares files before the work starts, and lists this case as future work.

| | File overlap tools | Pull request checks | Airspace |
|---|---|---|---|
| Acts before code is written | Yes | No | **Yes** |
| Sees a break with no shared file | No | Some, for APIs | **Yes** |
| Lets both sides keep working | Wait or split | Wait | **Yes, on an agreed shape** |
| Checks the finished code | No | Yes | **Yes** |

Judges score five things at 20% each:

| Criterion | What we show |
|---|---|
| Technological implementation | Tested rules, safe storage when two agents write at once, MCP tools used by real agents |
| Design | A page a newcomer understands in 30 seconds |
| Potential impact | A measured problem that grows with every extra agent |
| Innovation | Agreements between agents, then a check against the real code |
| Presentation | One sharp story in 3 minutes, with a proof anyone can run |

## 4. How it works

| Step | What happens | Who |
|---|---|---|
| 1. Plan | The agent says what it will change and what it relies on | Agent, with `file-plan` |
| 2. Verdict | Fixed rules answer **clear**, **caution** or **hold** | Airspace |
| 3. Agree | On a hold, one side proposes the exact new shape. A person presses **Accept** | Agent, with `propose-agreement`, then a person in Jira |
| 4. Build | Both agents work against the agreed shape | Agents |
| 5. Landing order | Airspace works out which work has to land first | Airspace |
| 6. Landing check | The scanner reads the real code and compares it with the promise | Agent, with `finish-plan` |
| 7. Rehearsal | The branches are really merged in a throwaway copy, type-checked and tested | The scanner, on your machine |

```
  Claude Code      Codex        Third agent (optional)
       \             |             /
        \            |  MCP       /        each agent has its own work item
         v           v           v         and its own copy of the code
      +--------------------------------+
      |            Airspace            | <---- a person accepts agreements in Jira
      |  fixed rules, one shared board | <---- Rovo explains a hold in plain words
      +--------------------------------+
                     |
             merge, then run all tests
```

**Choices we do not change**

- Rules decide. AI only explains. The same plans always give the same verdict. The rules read signatures, so a harmless change does not stop anyone.
- Only a person accepts an agreement.
- The app runs fully on Atlassian, with no outside server and no AI key.
- Code stays on the developer's machine. Only names and signatures are sent.
- A work item you cannot see is never named to you.

Details: [architecture](airspace/docs/02-architecture.md).

## 5. The real multi-agent system

The app is the meeting point. The agents are separate programs. We call our own group of agents **the crew**. It is real: separate AI sessions, each with its own task, its own copy of the code and no view of the others. Only Airspace connects them.

### Who is in the crew

| Role | Who plays it | Job |
|---|---|---|
| Worker A | Claude Code session (Junaid) | PAY-12: changes `calculateRefund` |
| Worker B | A second Claude Code session, or Codex (Dhruv) | PAY-14: builds a report that relies on it |
| Worker C, optional | A third Claude Code session, or OpenCode on a free model | PAY-15: a receipt that relies on it too |
| Coordinator | Airspace | Verdicts, agreements, landing check. Rules, not AI |
| Decider | Junaid or Dhruv | Presses **Accept** or **Reject** in Jira |
| Runner | A small script, `airspace/demo/crew.mjs` | Makes the copies, starts the workers, merges, runs the tests, saves the result |

PAY-12 and PAY-14 are the names in the demo code. On the live site each worker needs a real work item, such as `PLAT-1` and `PLAT-2`.

### How one run goes

1. The runner makes a fresh git repository from `airspace/demo/base`, with one worktree per worker.
2. It starts all workers at the same time. Each gets only its own task text.
3. Each worker files a plan. The one that gets **hold** proposes an agreement and stops.
4. A person accepts it in Jira. The runner then continues the stopped worker.
5. Each worker finishes with the scanner and `finish-plan`. Work that landed is merged at once, and the others get it before they go on.
6. The runner runs all tests on the merged code and writes down the result, good or bad.
7. The same tasks also run **without** Airspace. That is the fair comparison.

### What powers the agents, and what it costs

We start with what we already have. Facts checked on December 17, 2026.

| Option | Cost | State | Use it for |
|---|---|---|---|
| Claude Code sessions on Junaid's computer | Already paid for, counts toward his plan limits | **Works with Airspace today** | Most runs |
| Codex on Dhruv's computer | Already paid for | Connected, reads plans | The two-vendor story in the video |
| OpenCode with a free DeepSeek model, on Junaid's computer | Free model | Runner ready. Waits for Junaid's yes: on December 18 it started in the wrong folder and read project files. Fixed, see the note below | Worker C |
| Gemini API, free tier | Free for some models. Google may use free-tier content to improve its products | Not tried | Backup for worker C |
| Groq API | The only limits we could read are about 8,000 tokens a minute. We could not confirm the free plan's own limits | Not tried | Backup only. That is tight for an agent that reads code |
| Gemini CLI | No free individual access since June 18, 2026. It moved to Antigravity CLI | Ruled out | Nothing |

**Rules for the crew**

- AI keys belong to the agents, never to the app. The Forge app stays free of keys.
- Keys live only in a `.env` file on your own computer. Git ignores `.env` files. Never paste a key into chat.
- Free-tier agents see only the demo code, never private code or real Jira data.
- Every agent works only in its own folder. The runner stops the run if one leaves it. Outside models need Junaid's yes for each run.
- Agents run on our own computers. Airspace sign-in needs a person in a browser, so hosting them in the cloud adds work and proves nothing extra.
- Runs happen in a folder outside this repository. Inside it, agents would read our `CLAUDE.md` and `AGENTS.md` and know about Airspace, which would spoil the "without" runs.
- Every run is recorded, including the ones that go against us.

**What went wrong on December 18.** In one run OpenCode started in this repository instead of its own copy. It read 13 project files, parts of the docs and the file names on Junaid's Desktop, and these went to the free model. It changed nothing. The log holds no keys, passwords, real email addresses or site names. The runner now sets the folder in every way the tool reads it, and its limits no longer depend on the folder.

### Crew checklist

- [x] Claude Code connects to Airspace and uses the tools
- [x] An agent given a normal coding task files a plan without being told, stops on hold and proposes an agreement
- [x] Two sessions file clashing plans within a second, and exactly one goes on hold (4 of 4 tries)
- [x] Runner: start, wait for a person, continue, merge, test, in one command. Two or three agents (`airspace/demo/crew.mjs`)
- [x] Runner tested from start to end with real git. In those tests a stand-in replaces the AI
- [x] Seven finished runs without Airspace: 7 of 7 broke after a clean merge. The rehearsal found the cause in all seven ([results](airspace/docs/trial-results.md))
- [x] Codex connects to Airspace and reads plans (Dhruv)
- [x] Full runs with Airspace: 7 of 8 finished runs passed. The failed one showed a gap in our rules. It is fixed, and run `with-13` proves it
- [x] Full runs where a person presses **Accept**: `with-14` with two agents and `with-15` with three, both passed. `with-10` to `with-12` got stuck on a mistake of ours, now fixed
- [x] At least 5 runs with Airspace, all in `airspace/docs/trial-results.md`
- [x] A run with three agents without Airspace: broken in two places, both found by the rehearsal
- [x] A run with three agents with Airspace: passed
- [x] A run with two vendors: dropped on December 20. Every trial run uses Claude Code

## 6. Setup checklist

**Accounts and app**

- [x] Atlassian account, Forge CLI, login
- [x] Test site with Jira and Rovo
- [x] App registered, its id saved in `manifest.yml`
- [x] Deployed and installed (development version)
- [x] MCP tools switched on for the site
- [x] Claude Code connected to Airspace
- [x] GitHub repository, rules for both AIs, guide for Dhruv
- [x] Dhruv invited
- [x] Public repository filled, tests pass there on Linux
- [x] Website online: https://ken-kanike.github.io/Airspace/
- [x] Production release on December 18. Installed from the judges' link and tested on December 21
- [x] Sharing is on. The install link is public on the website since December 20
- [x] Weekly report and cleanup of account ids, built and tested offline
- [x] Weekly report seen working on a live site (December 20)
- [x] Install link on the website and in the README (December 20)
- [x] Dhruv's own site runs the app
- [x] Dhruv's Codex connected to Airspace
- [x] Age and country rules checked for both of us ([rules](https://codegeist2026.devpost.com/rules)). Confirmed by Junaid on December 18

## 7. Product checklist

**Built and tested offline (175 tests pass)**

- [x] Contract names, verdict rules, right of way, agreements, landing check
- [x] Compatible changes: old calls keep working, so no hold
- [x] Landing order for any number of plans, and circular waits
- [x] No landing while a proposal on a relied-on contract is undecided
- [x] The landing check judges what was really built, not what was promised
- [x] Scanner for TypeScript, JavaScript and Python. It follows names through index files
- [x] Pull request check as a GitHub Action
- [x] Merge rehearsal in a throwaway copy
- [x] Scanner as a package that installs on its own
- [x] Storage that loses nothing when agents write at once
- [x] Page, panel, "Connect your agent" tab, logo. Both screens have automatic tests
- [x] A person can withdraw a stuck plan
- [x] "What happened" on the page, and three Rovo buttons: ask why, help me decide, summary
- [x] Live view of all agents side by side, and a replay of real runs
- [x] `npm run proof` shows the break and the fix with real git merges

**Proven on the live site**

- [x] Sample data loads, **Accept** turns both plans clear
- [x] Panel shows on a work item
- [x] Rovo agent explains a hold
- [x] `list-plans`, `file-plan`, `check-plan` and `propose-agreement` work from Claude Code
- [x] Account ids stay out of every reply
- [x] Compatible change gets a caution, and a broken harmless promise does not land
- [x] The new version on screen: landing order and icon
- [x] **Withdraw plan** in the panel, "What happened" and the Rovo buttons
- [x] `finish-plan` against an accepted agreement: broken refused, kept landed, and the other side waited its turn
- [x] Screens in light and dark mode, a narrow window, keyboard only
- [x] Two different people get two different owners. Covered by automatic tests (`engine.test.ts`), see the decision of December 18
- [x] A hidden work item never shows its key. Covered by automatic tests (`leaks.test.ts`, `security.test.ts`, `page.test.ts`)
- [x] The pull request check runs on GitHub: it failed a rename without its callers, as it should, in pull request 2 (closed, never merged)
- [x] The production version: installed from the judges' link and tested on December 21

## 8. Schedule

Changed on December 18: first all the code, then testing, then the video. Dhruv is not available, so Claude prepares everything and Dhruv only posts it. Junaid is done with click testing.

**Phase 1, Friday December 18: code (Claude)**

- [x] Everything under "Built and tested offline"
- [x] The new version on Junaid's development site

**Phase 2, Friday evening and Saturday: testing (Junaid and Claude, click by click)**

- [x] Every open item under "Proven on the live site"
- [x] The crew runs with Airspace
- [x] Fix what this finds, each fix with a test
- [x] Production release, install link and judge instructions, after Junaid's yes
- [x] Freeze the code: version 1.1.4, December 20

**Phase 3, Sunday and Monday: presentation (Claude prepares, Dhruv posts)**

- [x] Video draft from real runs (`video/`), thumbnail, gallery pictures and Devpost text
- [x] Final voice for the video, then upload it
- [x] Both: final checks, then **submit on Monday**. Submitted on December 21

**Tuesday, December 22:** spare day only. Closes 20:00 UTC.

Task details, live check results and risks: [build plan](airspace/docs/03-build-plan.md).

## 9. Not building

Marketplace listing before the contest ends (it switches the install link off), code hosting, automatic merging, verdicts made by AI, blocking Jira workflows, Confluence, agents that edit the same Jira page, a chat between agents, agents hosted in the cloud.

**If time runs short, drop in this order:** the run with three agents, the run with two vendors, then the number of trial runs. If only one run exists, we call it one run.

**Never drop:** live checks, sample data, accept and reject, landing check, a test on a clean site.

## 10. Decisions

| Decision | Who | When | State |
|---|---|---|---|
| Problem, name and angle | Junaid | Dec 17 | ✅ Broken contracts, "Airspace" |
| No paid services | Junaid | Dec 17 | ✅ Decided |
| Codex is Dhruv's part only | Junaid | Dec 17 | ✅ Decided |
| All code first, then testing, then Dhruv's presentation work | Junaid | Dec 18 | ✅ Decided |
| Real agents, starting with our own local sessions | Junaid | Dec 17 | ✅ Decided |
| Folder outside the repository for crew runs | Junaid | Dec 17 | ✅ `airspace-crew-runs`, now next to this repository in `Desktop/Codegeist Main` |
| No landing while a proposal on a relied-on contract is undecided | Junaid | Dec 18 | ✅ Built. Junaid can still reverse it |
| Run OpenCode with its free model again | Junaid | Dec 20 | ✅ Dropped |
| Production release and sharing | Junaid | Dec 18 | ✅ Released and shared. The link is public since December 20 |
| How judges and users get the code and the scanner | Junaid | Dec 18 | ✅ The public repository [Airspace](https://github.com/Ken-Kanike/Airspace), a copy of `airspace/` made by `tools/publish.mjs`, without our work notes |
| No more click testing by Junaid | Junaid | Dec 18 | ✅ The two-person checks stay covered by automatic tests only, unless a second account turns up |

## 11. How we know we succeeded

- [x] A judge understands the problem in 30 seconds
- [x] A judge sees a hold resolved in under 2 minutes, with no AI tool: Path 1 of the [judge instructions](airspace/docs/07-judge-instructions.md)
- [x] A judge with Claude Code or Codex can repeat it: Path 2 of the judge instructions
- [x] The video shows real agents finishing without a break. Both are Claude Code, because the second vendor was dropped
- [x] Every number we show can be reproduced or traced to a source
- [x] Submitted on Monday, December 21
