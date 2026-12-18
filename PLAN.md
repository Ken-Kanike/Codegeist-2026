# Airspace: master plan

This is the one page that keeps us on target: what we build, why, how, and what is done.
If another document disagrees with this page about the goal or the status, this page wins.

**Last updated:** December 18, 2026. **Submission closes:** Tuesday, December 22, 2026, 20:00 UTC. **We submit:** Monday, December 21.

**How to use the tick marks**

- `[x]` means finished **and** checked. Written but not checked stays `[ ]`.
- Whoever finishes an item ticks it in the same commit. Dhruv's AI may not edit this file, so Dhruv tells Junaid and Junaid ticks it.
- A new idea goes into "Not building" or "Extras" first. It does not go straight into the code.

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

Most tools compare **files**. Our case has no shared file. The closest rival lists it as future work ([rivals](research/06-rivals-and-angle.md)).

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
| 5. Landing check | The scanner reads the real code and compares it with the promise | Agent, with `finish-plan` |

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

- Rules decide. AI only explains. The same plans always give the same verdict.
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
| Worker C, optional | An agent on a free AI key | A third task, to show three agents and another vendor |
| Coordinator | Airspace | Verdicts, agreements, landing check. Rules, not AI |
| Decider | Junaid or Dhruv | Presses **Accept** or **Reject** in Jira |
| Runner | A small script, `airspace/demo/crew.mjs` | Makes the copies, starts the workers, merges, runs the tests, saves the result |

PAY-12 and PAY-14 are the names in the demo code. On the live site each worker needs a real work item, such as `PLAT-1` and `PLAT-2`.

### How one run goes

1. The runner makes a fresh git repository from `airspace/demo/base`, with one worktree per worker.
2. It starts all workers at the same time. Each gets only its own task text.
3. Each worker files a plan. The one that gets **hold** proposes an agreement and stops.
4. A person accepts it in Jira. The runner then continues the stopped worker.
5. Each worker finishes with the scanner and `finish-plan`.
6. The runner merges both branches, runs all tests and writes down the result, good or bad.
7. The same tasks also run **without** Airspace. That is the fair comparison.

### What powers the agents, and what it costs

We start with what we already have. Facts checked on December 17, 2026.

| Option | Cost | State | Use it for |
|---|---|---|---|
| Claude Code sessions on Junaid's computer | Already paid for, counts toward his plan limits | **Works with Airspace today** | Most runs |
| Codex on Dhruv's computer | Already paid for | Connected, reads plans | The two-vendor story in the video |
| OpenCode with a free DeepSeek model, on Junaid's computer | Free model | Runs on demo code. Airspace sign-in not done yet | Worker C, first choice |
| Gemini API, free tier | Free for some models. Google may use free-tier content to improve its products | Not tried | Backup for worker C |
| Groq API | The only limits we could read are about 8,000 tokens a minute. We could not confirm the free plan's own limits | Not tried | Backup only. That is tight for an agent that reads code |
| Gemini CLI | No free individual access since June 18, 2026. It moved to Antigravity CLI | Ruled out | Nothing |

**Rules for the crew**

- AI keys belong to the agents, never to the app. The Forge app stays free of keys.
- Keys live only in a `.env` file on your own computer. Git ignores `.env` files. Never paste a key into chat.
- Free-tier agents see only the demo code, never private code or real Jira data.
- Agents run on our own computers. Airspace sign-in needs a person in a browser, so hosting them in the cloud adds work and proves nothing extra.
- Runs happen in a folder outside this repository. Inside it, agents would read our `CLAUDE.md` and `AGENTS.md` and know about Airspace, which would spoil the "without" runs.
- Every run is recorded, including the ones that go against us.

### Crew checklist

**Level 1: two Claude Code sessions (Junaid, no help needed)**

- [x] A Claude Code session connects to Airspace and uses the tools
- [x] An agent given a normal coding task files a plan without being told, stops on hold and proposes an agreement (one try)
- [x] Two sessions file clashing plans within a second, and exactly one goes on hold (4 of 4 tries)
- [x] Junaid approves a folder outside this repository for the runs: `Desktop/airspace-crew-runs`
- [ ] `airspace/demo/crew.mjs`: the start step works. The finish step is not tested yet
- [ ] One full run with Airspace: plan, hold, accept, build, landing check, merge, tests
- [x] One full run without Airspace, same tasks: both passed alone, git merged cleanly, the merged tests failed
- [ ] At least 5 runs of each kind, all recorded in `airspace/docs/trial-results.md`. Without Airspace: 5 of 5 broke after a clean merge. With Airspace: 3 started, none finished
- [ ] Fix what these runs showed: in 2 of the 3 runs with Airspace, the first worker landed code for the old shape while the other was on hold. The rule is fixed and tested offline. A crew run must confirm it

**Level 2: two vendors (Junaid and Dhruv)**

- [x] Codex connects to Airspace and reads plans (Dhruv, December 18). Filing a plan is still to try
- [ ] One full run with Claude Code and Codex, recorded for the video

**Level 3: a third agent on a free key (optional)**

Start only when level 2 is done. Stop if it does not work after half a day.

- [ ] Junaid signs OpenCode in to Airspace in the browser
- [ ] `crew.mjs` can start OpenCode as a worker. Only if that fails: a small worker on a free Gemini key
- [ ] One full run with three agents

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
- [x] Dhruv's own site runs the app
- [x] Dhruv's Codex connected to Airspace
- [ ] Age and country rules checked for both of us ([rules](https://codegeist2026.devpost.com/rules))

## 7. Product checklist

**Core: built and tested offline (56 tests pass)**

- [x] Contract names and cleaning
- [x] Verdict rules and right of way
- [x] Agreements: propose, accept, reject, notice a plan that departs from one
- [x] Landing check rules
- [x] Scanner for TypeScript and JavaScript
- [x] Storage that loses nothing when agents write at once
- [x] `npm run proof` shows the break and the fix with real git merges

**Proven on the live site**

- [x] Sample data loads, **Accept** turns both plans clear
- [x] Panel shows on a work item
- [x] Rovo agent explains a hold
- [x] `list-plans`, `file-plan`, `check-plan` and `propose-agreement` work from Claude Code
- [x] Account ids stay out of every reply
- [ ] `finish-plan` with a real scan on the live site
- [ ] Two different people get two different owners
- [ ] A hidden work item never shows its key
- [ ] All of it again on the production version

**Screens (Dhruv)**

- [x] Starter page and panel
- [x] Screens for page tasks 1 to 7 and the panel merged (pull request 1). The items below stay open until checked in Jira: light, dark, narrow, keyboard
- [ ] Page tasks 1 to 3: counts, agreement card, readable names
- [ ] Page tasks 4 to 7: reasons, sample data, "Connect your agent" tab, refresh
- [ ] Finished panel
- [ ] Logo

## 8. Schedule

**Friday, December 18: prove it live**

- [ ] Junaid: live landing check with a real scan
- [ ] Junaid: crew level 1, first run with and without Airspace
- [ ] Junaid: prepare the hidden work item for the two-person checks
- [ ] Dhruv: setup, Codex connected, page tasks 1 to 3
- [ ] Both: the two-person checks

**Saturday, December 19: make it good**

- [ ] Junaid: fix what Friday found, each fix with a test
- [ ] Junaid: finish the trial runs
- [ ] Dhruv: page tasks 4 to 7, panel, logo
- [ ] Both: crew level 2, the full story with two vendors

**Sunday, December 20: record**

- [ ] Junaid: production release and install link
- [ ] Junaid: judge instructions finished
- [ ] Dhruv: follows those instructions on a clean site with no help
- [ ] Both: record the demo
- [ ] Both: look at the rival's repository again
- [ ] Both: freeze the code

**Monday, December 21: submit**

- [ ] Junaid: decide how judges see the code
- [ ] Dhruv: video public on YouTube, Devpost filled in
- [ ] Both: final checks, then **submit**

**Tuesday, December 22:** spare day only.

Task details, live check results and risks: [build plan](airspace/docs/03-build-plan.md).

## 9. Not building

Marketplace listing, code hosting, automatic merging, verdicts made by AI, blocking Jira workflows, Confluence, agents that edit the same Jira page, a chat between agents, agents hosted in the cloud.

**Extras, only if everything above is done:** a pull request check, Python in the scanner.

**If time runs short, drop in this order:** extras, crew level 3, panel polish, automatic refresh, then the number of trial runs. If only one run exists, we call it one run.

**Never drop:** live checks, sample data, accept and reject, landing check, a test on a clean site.

## 10. Decisions

| Decision | Who | When | State |
|---|---|---|---|
| Problem, name and angle | Junaid | Dec 17 | ✅ Broken contracts, "Airspace" |
| No paid services | Junaid | Dec 17 | ✅ Decided |
| Codex is Dhruv's part only | Junaid | Dec 17 | ✅ Decided |
| Real agents, starting with our own local sessions | Junaid | Dec 17 | ✅ Decided |
| Folder outside the repository for crew runs | Junaid | Dec 17 | ✅ `Desktop/airspace-crew-runs` |
| No landing while a proposal on a relied-on contract is undecided | Junaid | Dec 18 | ✅ Built. Junaid can still reverse it |
| Add a third agent on a free key | Junaid | Sat | Open |
| Production release and sharing | Junaid | Sun | Open |
| How judges and users get the code and the scanner | Junaid | Mon | Open |

## 11. How we know we succeeded

- [ ] A judge understands the problem in 30 seconds
- [ ] A judge sees a hold resolved in under 2 minutes, with no AI tool
- [ ] A judge with Claude Code or Codex can repeat it
- [ ] The video shows two real agents from two vendors finishing without a break
- [ ] Every number we show can be reproduced or traced to a source
- [ ] Submitted on Monday
