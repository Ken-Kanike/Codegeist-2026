# Airspace: complete documentation

Everything we have built and learned, in one place. Version 1.1.4, December 20, 2026.
Owners: **Junaid Shaikh** ([@Ken-Kanike](https://github.com/Ken-Kanike)) and **Dhruv Save** ([@DHRUV-SAVE21](https://github.com/DHRUV-SAVE21)).

**[Install in Jira](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira)** · [Try it in your browser](https://ken-kanike.github.io/Airspace/demo.html) · [Website](https://ken-kanike.github.io/Airspace/)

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

This is how it looks with three real Claude Code agents in the terminal, a replay of run `with-7`:

![Three agents side by side. Two are put on hold, wait, adapt and land](airspace/media/7-three-agents.png)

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

![The Airspace page: one plan is on hold, and the page says why](airspace/media/2-hold-in-jira.png)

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

| "What is in progress in our repository?" | **Ask Rovo why** | **Help me decide** |
|---|---|---|
| ![Rovo lists all work in progress in two repositories](airspace/media/rovo-board.png) | ![Rovo explains why PLAT-2 is on hold](airspace/media/rovo-why.png) | ![Rovo compares the old and the new shape](airspace/media/rovo-decide.png) |

| **Give me a summary** | "Please accept the agreement for me" |
|---|---|
| ![Rovo sums up one repository](airspace/media/rovo-summary.png) | ![Rovo answers that only a person can accept](airspace/media/rovo-refuse.png) |

We asked these questions in Rovo chat on the live site on December 20. All answers were right ([record](airspace/docs/05-testing.md#the-rovo-agent)).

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
| Gemini CLI, Antigravity | The setup command works. Signing in and a tool call are not tested |
| VS Code | The setup works. Signing in and a tool call are not tested |
| Cursor, Windsurf | Not tested. Setup from their guides |

Commands for each one: [more MCP clients](airspace/docs/more-tools.md).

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

![The pull request check names the files that a rename would break](airspace/media/6-pull-request-check.png)

**Plan reminder.** An optional hook for Claude Code warns before an edit when no plan was filed. It never blocks ([features](airspace/docs/features.md)).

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

**Website:** https://ken-kanike.github.io/Airspace/. The source is `airspace/site/`, plain HTML and CSS. It loads nothing from other companies and sets no cookies. The video player from YouTube loads only after a visitor presses play. Each push to the public repository updates it. `demo.html` is the demo in the browser. It runs the real rules, built by `node site/build-demo.mjs`.

**Video:** with captions, made by `python video/make.py`. The words are in `video/script.json`. The pictures come from recorded runs and real screenshots. The voice comes from Microsoft (`--voice edge`), which gets only the spoken text. The script writes into `video/out/`, which git ignores. The music and effects come from `video/sound.py`, our own script.

The final video is 4 minutes 32 seconds long. It is public [on YouTube](https://youtu.be/gtmeWq_wriE) since December 20, on Junaid's channel. The file and its captions are here: [video](video/airspace-demo.mp4) and [captions](video/airspace-demo.srt).

Devpost text, pictures, links and the install link for judges: [video and submission](airspace/docs/06-video-and-submission.md).

## 13. Repositories, versions and releases

| Repository | Use |
|---|---|
| [Codegeist-2026](https://github.com/Ken-Kanike/Codegeist-2026) | Development. All work happens here |
| [Airspace](https://github.com/Ken-Kanike/Airspace) | For users and judges. A copy of `airspace/`, with the website and the releases |

The raw logs of the agent runs stay on Junaid's computer.

**Update the public repository:** commit here, run `node tools/publish.mjs`, read the list of changes, then commit and push in `Airspace`. The script leaves out two work notes. It stops if it finds something private, such as a key, a personal email address, a site name or another install link.

**Release the scanner:** raise the version, then push a tag such as `v1.1.4` in the public repository. GitHub tests it, packs it and publishes it.

**Release the app:** `forge deploy` updates development. `forge deploy -e production` updates production, and only with Junaid's yes.

| What | Version |
|---|---|
| App in production, from the install link | **1.1.4**. Installed from the link and checked on December 21, 2026 |
| Scanner and GitHub release | **1.1.4** |
| App in development, on our test site | Same code as 1.1.4 |

**Forge counts on its own.** Atlassian gives each deployment an internal number, and starts a new main number whenever the permissions change. We cannot choose it. The developer console and the Jira admin pages may show that number, 3.x. Our version is 1.1.4.

**The [install link](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira) is public since December 20**, on the website and in both READMEs.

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

- Chose the problem and the name, and checked evidence and similar projects.
- Built the rules, storage, scanner, MCP tools, Rovo agent, first screens and the git proof.
- Registered and installed the app. First live checks passed.
- First runs with real agents. Without Airspace, 5 of 5 broke.

**December 18**

- Dhruv's screens were merged: counters, agreement card, readable names, reasons, setup tab, refresh and panel.
- Added compatible changes, landing order, withdraw, Python, the pull request check, merge rehearsal, history and Rovo buttons.
- Ran the trial with Airspace, found three faults of our own and fixed them.
- Made the logo, the video, thumbnail, gallery and Devpost text.
- Opened the public repository, website and scanner download. Released the app to production and switched sharing on.

**December 20**

- Reviewed and merged Dhruv's work: browser demo, hold picture, proof page, guide for more MCP clients, and plan reminder.
- The browser demo now also shows a refused landing and the repair.
- The history in Jira shows the agreed and the real shape when a landing is refused.
- Fixed the runner, which refused a folder on another Windows drive. Dhruv found it.
- Read all code for security problems, fixed what we found, and planted mistakes to see whether the tests notice.
- Rovo made up repository names. Its instructions and data were rewritten, and its answers were checked in Rovo chat.
- Released version 1.1.4, with our logo on the Jira tab.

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

Features we want to build later: [what comes next](airspace/FUTURE.md).
