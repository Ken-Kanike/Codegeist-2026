# Airspace: complete documentation

Everything we have built and learned, in one place. State: December 18, 2026.
Owners: **Junaid Shaikh** ([@Ken-Kanike](https://github.com/Ken-Kanike)) and **Dhruv Save** ([@DHRUV-SAVE21](https://github.com/DHRUV-SAVE21)).

This page explains the whole project and links to the details. The open work is in [PLAN.md](PLAN.md#what-is-left). If two pages disagree about the goal or the status, PLAN.md wins.

1. [The idea](#1-the-idea)
2. [A full example](#2-a-full-example)
3. [The words we use](#3-the-words-we-use)
4. [The Jira app](#4-the-jira-app)
5. [The five MCP tools](#5-the-five-mcp-tools)
6. [How a verdict is made](#6-how-a-verdict-is-made)
7. [The scanner](#7-the-scanner)
8. [How it is built](#8-how-it-is-built)
9. [Security and privacy](#9-security-and-privacy)
10. [Tests](#10-tests)
11. [The trial with real agents](#11-the-trial-with-real-agents)
12. [Website and video](#12-website-and-video)
13. [Repositories, versions and releases](#13-repositories-versions-and-releases)
14. [Commands](#14-commands)
15. [How we got here](#15-how-we-got-here)
16. [What went wrong, and what we learned](#16-what-went-wrong-and-what-we-learned)
17. [Limits](#17-limits)

## 1. The idea

Several AI agents work at the same time, and each sees only its own task. One changes a function. Another calls the old version in a different file. Both pass their own tests, git merges them without a conflict, and the combined code is broken.

Most tools compare files, and here no file is shared. Airspace compares **what the code depends on**. Agents say what they will change and rely on before they write code. If that clashes, they agree on the new shape first. At the end, Airspace checks the real code against that promise.

| Evidence | Source |
|---|---|
| 105 of 108 runs broke after a clean merge when an agent used a function that was being changed elsewhere. These tasks were built to test exactly this | [Passes Alone, Fails Together](https://arxiv.org/abs/2609.25396) |
| Telling the agent about the other change fixed 89 of those runs | Same study |
| Agents without a coordinator start colliding | [Atlassian's guide](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira) |

For public texts, use only the claims listed in [video and submission](airspace/docs/06-video-and-submission.md#claims-we-may-use).

## 2. A full example

| # | Who | What happens |
|---|---|---|
| 1 | Agent on PAY-14 | Files a plan: "I rely on `calculateRefund`." Verdict: **clear** |
| 2 | Agent on PAY-12 | Files a plan that changes `calculateRefund`. Verdict: **hold**, because PAY-14 relies on it |
| 3 | Agent on PAY-12 | Proposes the exact new signature and stops |
| 4 | A person | Presses **Accept** in Jira. Both plans turn **clear**, and PAY-12 now has to land first |
| 5 | Agent on PAY-12 | Finishes. The landing check compares its real code with the agreement, and it lands |
| 6 | Agent on PAY-14 | Builds against the agreed shape and lands second |
| 7 | Git | Merges both. All tests pass |

PAY-12 and PAY-14 are demo names. The sample data in Jira uses `SAMPLE-12` and `SAMPLE-14`.

## 3. The words we use

| Word | Meaning |
|---|---|
| Plan | What one work item will change and rely on |
| Contract | Something other code depends on: a function, type, API, table or event |
| Verdict | clear, caution or hold |
| Brief | Short text that tells an agent what another plan is doing |
| Agreement | The exact new shape of a contract, accepted by a person |
| Landing check | The comparison of real code with the plan and the agreement |

Contracts are written like this:

| Kind | Example |
|---|---|
| Exported code | `code:src/refunds/calc.ts#calculateRefund` |
| HTTP endpoint | `api:POST /refunds/{id}` |
| Table or column | `table:refunds.amount` |
| Event | `event:refund.created` |

## 4. The Jira app

### The Airspace page

In a Jira space, open **Airspace** in the row of tabs, or under **More**.

| Part | What it shows |
|---|---|
| Repository list | Every repository with live plans, latest activity first |
| Counters | Plans in progress, on hold, and agreements needed |
| Agreement card | The old and the new shape, who is affected, **Accept** and **Reject** |
| Landing order | Which work has to land first, work that waits in a circle, and work that waits for a person |
| Plans | Each work item with its verdict, the reason, what it changes and what it relies on |
| What happened | The story step by step, newest first. A refused landing shows the agreed and the real shape |
| Rovo buttons | **Ask Rovo why** explains a hold. **Help me decide** compares both shapes. **Give me a summary** covers the repository |
| Load sample data | Two sample plans that clash, so anyone can try it without an AI tool |
| Connect your agent | Setup for Claude Code, Codex and Cursor, and for the scanner |

The page reloads every 15 seconds.

### The panel on a work item

Shows the verdict, the next step and up to three findings. **Withdraw plan** removes a plan when its agent stopped for good.

### The Rovo agent

**Airspace Controller** answers questions about the board, through the same tools. It explains, and it can propose a shape. It cannot accept, reject or change a verdict. If nobody names a repository, it gets all work in progress at once, with the reasons.

Every button and every feature: [everything in Airspace](airspace/docs/features.md).

Details: [frontend guide](airspace/docs/04-frontend-guide.md).

## 5. The five MCP tools

Any AI client that speaks MCP can use them. Address: `https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1`. A site admin has to switch the tools on first ([steps](airspace/docs/07-judge-instructions.md)).

| Tool | When | What comes back |
|---|---|---|
| `file-plan` | Before editing code, and again if the plan grows | The verdict, with a brief for each clash |
| `check-plan` | After a decision, and before finishing | The current verdict, the reasons, and what has to land first. It finds the repository by itself |
| `list-plans` | To see what others do | All visible plans, agreements and the landing order. Without a repository, all of them |
| `propose-agreement` | On a hold | An open proposal for a person to decide |
| `finish-plan` | When the work is done, before merging | Landed or not, with the result for each contract |

No tool can accept an agreement. That is on purpose.

The skill [avoid-broken-contracts](airspace/skills/avoid-broken-contracts/SKILL.md) teaches agents when to call which tool.

| Client | Tried |
|---|---|
| Claude Code | All five tools, in full runs |
| Codex | Connected and read plans. No full run yet |
| Cursor | Not tested |

## 6. How a verdict is made

The rules are fixed. The same plans always give the same verdict.

| Situation | Verdict |
|---|---|
| I change something they rely on, or the other way round | **hold** for the later one, caution for the earlier |
| Both change the same contract, or both create it | **hold** for the later one, caution for the earlier |
| A person accepted an agreement, and the plan matches it | clear |
| The signature changes, but old calls keep working | caution |
| Only the behaviour changes | caution |
| Both edit the same file | caution, because git will show it |
| Nothing is shared | clear |

This is the short version. [Architecture](airspace/docs/02-architecture.md#how-a-verdict-is-made) has every rule.

- **Right of way.** Whoever declared a contract first keeps it. Exactly one side waits.
- **Landing check.** It looks at what was really built. A broken promise does not land.
- **Time limits.** An active plan expires 8 hours after it was last filed. Landed plans are remembered for 7 days.

## 7. The scanner

The command `airspace` runs on the developer's machine, needs no account and sends nothing. It reads TypeScript, JavaScript and Python. It needs Node.js 22.18 or later, and git.

```
npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
```

| Command | Use |
|---|---|
| `airspace map <files>` | Names what these files export and rely on |
| `airspace diff --base main` | Names what this branch really changed |
| `airspace check --base main` | Shows which code still relies on what changed. Fails when a file imports a name that is gone |
| `airspace rehearse --base main --branches a,b --test "npm test"` | Really merges the branches in a throwaway copy, and reports what breaks only in the combination |

`check` also runs as a GitHub Action on every pull request. See the [scanner's own guide](airspace/cli/README.md).

## 8. How it is built

```
Claude Code / Codex / Cursor          Person in Jira          Rovo Chat
        |  (MCP, OAuth)                     |                     |
        +------------- Forge functions (src/index.ts) ------------+
                                |
                       src/service.ts     checks input, permissions, redaction
                        /            \
            src/core/ (pure rules)    src/jira.ts (runs as the user)
                        |
                  src/store.ts   one document per repository, in Forge storage

On the developer's machine:  cli/airspace.mjs  reads code, prints contract names
```

| Folder in `airspace/` | Lines of code | Content |
|---|---|---|
| `src/` | about 2,500 | App: rules, service, storage, screens |
| `cli/` | about 600 | Scanner |
| `demo/` | about 870 | Proof with git, agent runner, replay |
| `tests/` | about 1,330 | 175 tests |

- **Platform:** Atlassian Forge, Node.js 24, Forge UI Kit screens, Forge storage.
- **No lost updates:** each repository is one document with a revision number. A write counts only if nobody else wrote first. Otherwise Airspace loads again and judges again.
- **Cost:** no AI key and no server. Forge bills storage and compute above a free monthly allowance, so watch the usage once others install the app.

Details: [architecture](airspace/docs/02-architecture.md).

## 9. Security and privacy

| Promise | How it is kept |
|---|---|
| Nobody can act as someone else | Identity comes from Forge, never from tool inputs |
| A hidden work item is never named | Lookups run as the user, and hidden keys are replaced in every reply and every error |
| Only a person accepts | Accepting exists only on the Jira page, and needs edit permission |
| Text from other agents is data | It is cleaned, shortened and quoted |
| Source code stays local | Only names and signatures are sent |

The app asks for three permissions: its own storage, reading Jira work, and reporting stored account IDs to Atlassian. All three are in the production version since December 20.

**Account IDs.** The app stores the Atlassian account ID of whoever filed a plan or decided an agreement. In the developer console we declared "Yes" for personal data, which means we must report these IDs to Atlassian regularly. A weekly job does that. On December 18 Atlassian refused it with error 401. Since the permission `report:personal-data` was added on December 20, the report works on the development site.

Public privacy page: https://ken-kanike.github.io/Airspace/privacy.html

## 10. Tests

`npm run verify` checks the types, runs 175 tests and proves the problem with real git merges. [Testing](airspace/docs/05-testing.md) lists what each file covers.

| Checked on the live development version | Result |
|---|---|
| Sample data, Accept, landing order, history | Works |
| Rovo agent and its three buttons | Works |
| All five tools from Claude Code | Works |
| Two sessions file at the same moment | Exactly one on hold, 4 of 4 tries |
| Landing check refuses a broken promise and lands a kept one | Works |
| Reject, and both shapes after a refused landing | Works |
| Weekly report of account IDs to Atlassian | Works since December 20 |
| Withdraw plan, dark mode, narrow window, keyboard only | Works |
| Pull request check on GitHub | Failed a bad rename, as it should |

| Checked for the public version | Result |
|---|---|
| Fresh clone: install, 148 tests and proof (version 1.0.0) | Passes |
| The same on GitHub's Linux machine | Passes |
| Scanner from the public link, all four commands | Works |
| Website and its links | All open |

| Not proven yet | Why |
|---|---|
| The production version on a Jira site | The install link refuses a site that already has the development version |
| Two different people get two different owners | Needs a second person. Automatic tests cover it |
| A hidden work item stays hidden on a live site | Same |
| A full run with two AI vendors | Dropped on December 20. Codex connected and read plans |

## 11. The trial with real agents

The runner starts real Claude Code sessions on tasks that clash. Each has its own copy of the code and no view of the others.

| | Finished runs | Merged tests passed | Not finished |
|---|---|---|---|
| Without Airspace | 7 | 0 | 1 |
| With Airspace | 8 | 7 | 7 |

The sample is small and the tasks were designed to clash, so this is not a general rate. Three of the unfinished runs got stuck on our own mistake, which we fixed. Three of the finished runs used three agents. [Every run](airspace/docs/trial-results.md) is listed.

The raw logs are in `Desktop/Codegeist Main/airspace-crew-runs`, outside this repository. Agents that run inside it would read our notes and know about Airspace.

## 12. Website and video

**Website:** https://ken-kanike.github.io/Airspace/. The source is `airspace/site/`, plain HTML and CSS. It loads nothing from other companies and sets no cookies. Each push to the public repository updates it. `demo.html` is the demo in the browser. It runs the real rules, built by `node site/build-demo.mjs`.

**Video:** with captions, made by `python video/make.py`. The words are in `video/script.json`. The pictures come from recorded runs and real screenshots. The voice comes from Microsoft (`--voice edge`), which gets only the spoken text. The script writes into `video/out/`, which git ignores. So far there is only a first overview from December 18: [video](video/airspace-demo-draft.mp4) and [captions](video/airspace-demo-draft.srt). The final video is made last, when Junaid says so.

Devpost text, pictures, links and the install link for judges: [video and submission](airspace/docs/06-video-and-submission.md).

## 13. Repositories, versions and releases

| Folder in `Desktop/Codegeist Main` | GitHub | Who sees it |
|---|---|---|
| `Codegeist 2026` | [Codegeist-2026](https://github.com/Ken-Kanike/Codegeist-2026) | Only us. All work happens here |
| `Airspace` | [Airspace](https://github.com/Ken-Kanike/Airspace) | Everyone. A copy of `airspace/` |
| `airspace-crew-runs` | None | Only on Junaid's computer |

**Update the public repository:** commit here, run `node tools/publish.mjs`, read the list of changes, then commit and push in `Airspace`. The script leaves out three work notes. It stops if it finds something private, such as a key, a personal email address, a site name or another install link.

**Release the scanner:** raise the version, then push a tag such as `v1.0.1` in the public repository. GitHub tests it, packs it and publishes it.

**Release the app:** `forge deploy` updates development. `forge deploy -e production` updates production, and only with Junaid's yes.

| Forge environment | Version | Used by |
|---|---|---|
| production | 3.1.0 | Anyone with the install link. Not installed anywhere yet |
| development | 3.5.0 | Junaid's site |
| dhruv | Own copy | Dhruv's site |

**The install link is public since December 20**, on the website and in the public README.

**Marketplace:** not before the contest is over. Submitting the app there switches the install link off. Listing also needs a billing account and a partner agreement.

## 14. Commands

Run these in `airspace/`:

| Command | What it does |
|---|---|
| `npm install` | First time only, takes several minutes |
| `npm run verify` | Types, tests and proof. Must pass before every commit |
| `npm run proof` | Shows the break and the fix with real git merges |
| `node demo/crew.mjs run <folder> --with --live` | Runs real agents with Airspace, side by side |
| `node demo/crew.mjs run <folder> --without` | The same tasks without Airspace |
| `node demo/crew.mjs replay <folder>` | Plays a recorded run again |
| `node demo/crew.mjs summary <folder of runs> --write` | Writes the table of all runs |
| `forge logs -e development` | Shows errors of the live app. PowerShell only |

Run these in the repository root:

| Command | What it does |
|---|---|
| `node tools/publish.mjs` | Copies the app to the public repository |
| `python video/make.py` | Makes the video |

## 15. How we got here

**December 17**

- Chose the problem and the name, and checked rivals and evidence.
- Built the rules, storage, scanner, MCP tools, Rovo agent, first screens and the git proof.
- Registered and installed the app. First live checks passed.
- First runs with real agents. Without Airspace, 5 of 5 broke.

**December 18**

- Dhruv's screens were merged: counters, agreement card, readable names, reasons, setup tab, refresh and panel.
- Added compatible changes, landing order, withdraw, Python, the pull request check, merge rehearsal, history and Rovo buttons.
- Ran the trial with Airspace, found three faults of our own and fixed them.
- Made the logo, video draft, thumbnail, gallery and Devpost text.
- Opened the public repository, website and scanner download. Released the app to production and switched sharing on.

**December 20**

- Reviewed and merged Dhruv's work: browser demo, hold picture, proof page, guide for more MCP clients, plan reminder and competitor notes.
- The browser demo now also shows a refused landing and the repair.
- The history in Jira shows the agreed and the real shape when a landing is refused.
- Fixed the runner, which refused a folder on another Windows drive. Dhruv found it.

Every decision with its date: [PLAN.md](PLAN.md#10-decisions).

## 16. What went wrong, and what we learned

| What happened | What we did |
|---|---|
| Work landed for the old shape while the new one still waited for a person | Such work now waits for the decision |
| Both agents landed and the merged tests failed (`with-9`), because one never heard about code that had just landed | A breaking change now has to take on that code first. Run `with-13` met the same case, and the rule caught it |
| Three runs got stuck because of one semicolon in a type | Shapes are now compared by meaning, not by punctuation |
| Early rules held every signature change, also harmless ones | Airspace reads both signatures and holds only what breaks old calls |
| An outside AI agent started in the wrong folder and read 13 of our files | The runner keeps every agent in its own folder, and outside models need Junaid's yes for each run |
| Forge CLI lost its login in Git Bash | Run `forge` only in PowerShell |

The main lesson: passing tests and a clean merge say little when agents work apart. And a promise is worth little without a check.

## 17. Limits

- It cannot see an agent that never files a plan.
- APIs, tables and events are declared by hand.
- The scanner does not follow path aliases such as `@/`.
- A change in behaviour behind the same signature gets a caution, because no rule can verify it.
- The landing check trusts the scan an agent sends. It guides honest agents and is not a security control.
- It covers work on code, not agents that edit the same Jira work item or Confluence page.
