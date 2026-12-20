<p align="center"><img src="airspace/media/logo.png" alt="Airspace logo" width="120"></p>

<h1 align="center">Airspace for Jira</h1>

<p align="center"><b>Agree before you build.</b><br>Airspace stops AI agents that work at the same time from breaking each other's work.</p>

<p align="center">
<a href="https://ken-kanike.github.io/Airspace/">Website</a> ·
<a href="https://github.com/Ken-Kanike/Airspace">Public repository</a> ·
<a href="https://github.com/Ken-Kanike/Airspace/releases/latest">Scanner download</a> ·
<a href="DOCUMENTATION.md">Complete documentation</a> ·
<a href="PLAN.md#what-is-left">What is left</a>
</p>

> This is the **private** repository of the project. It holds the app, its tests, our research, the video and our plans.
> The public repository is a copy of the folder `airspace/`.

## Owners

| | GitHub | Built |
|---|---|---|
| **Junaid Shaikh** | [@Ken-Kanike](https://github.com/Ken-Kanike) | Rules engine, MCP tools, Rovo agent, scanner, agent runner, tests, website, video, releases |
| **Dhruv Save** | [@DHRUV-SAVE21](https://github.com/DHRUV-SAVE21) | Jira page and work item panel, "Connect your agent" tab, connection from Codex |

Entered in Atlassian **Codegeist 2026**, Apps for Software Teams, aiming at the bonus "Best app with Atlassian MCP". Submissions close on Tuesday, December 22, 2026, 20:00 UTC. We submit on Monday, December 21.

## The problem

Teams run several AI agents at once, and each agent sees only its own task.

1. Agent A changes the function `calculateRefund`.
2. Agent B writes a report that calls the old version, in a different file.
3. Both pass their own tests. Git merges them without a conflict.
4. The combined code is broken, and nothing warned anyone.

## What Airspace does

![Airspace in Jira: one plan is on hold, with the reason](airspace/media/2-hold-in-jira.png)

| Step | What happens |
|---|---|
| **Plan** | Before coding, an agent says what it will change and what it relies on |
| **Verdict** | Fixed rules compare it with all other work: **clear**, **caution** or **hold** |
| **Agree** | On a hold, an agent proposes the exact new shape. A person accepts it in Jira |
| **Build** | Both agents keep working, against the same agreed shape |
| **Check** | Before landing, a scanner compares the real code with the promise |

Rules decide and AI only explains. Source code stays on the developer's machine. The app runs on Atlassian, with no outside server and no AI key.

## What we have built

| Part | What it does | Where |
|---|---|---|
| Rules engine | Verdicts, right of way, agreements, landing check, landing order. Pure and tested | [airspace/src/core](airspace/src/core) |
| Five MCP tools | `file-plan`, `check-plan`, `list-plans`, `propose-agreement`, `finish-plan`, for Claude Code, Codex and others | [airspace/manifest.yml](airspace/manifest.yml) |
| Rovo agent | Explains a hold, helps with a decision, gives a summary. It cannot decide | [airspace/manifest.yml](airspace/manifest.yml) |
| Agent skill | Teaches any agent the workflow | [SKILL.md](airspace/skills/avoid-broken-contracts/SKILL.md) |
| Jira page | Plans, verdicts, agreements, landing order, history, sample data, agent setup | [airspace/src/frontend](airspace/src/frontend) |
| Work item panel | The verdict on each work item, with a way to withdraw a stuck plan | [panel.tsx](airspace/src/frontend/panel.tsx) |
| Scanner | Reads TypeScript, JavaScript and Python. Commands: `map`, `diff`, `check`, `rehearse` | [airspace/cli](airspace/cli) |
| Pull request check | A GitHub Action that names the code a change would break | [action.yml](airspace/cli/action.yml) |
| Agent runner | Runs real AI agents on clashing tasks, with and without Airspace, and replays the runs | [airspace/demo](airspace/demo) |
| Website | Home page and privacy page | [airspace/site](airspace/site) |
| Demo video | Made by a script from recorded runs | [video](video) |

## Results

Real Claude Code sessions got tasks that clash, each in its own copy of the code.

| | Finished runs | Merged tests passed |
|---|---|---|
| Without Airspace | 7 | 0 |
| With Airspace | 8 | 7 |

The sample is small and the tasks were designed to clash, so this is not a general rate. Another 7 runs with Airspace and 1 without did not finish. [Every run](airspace/docs/trial-results.md) is listed, with the reasons.

## Status on December 20, 2026

| | State |
|---|---|
| Automatic tests | 175 pass, and `npm run proof` holds |
| Production | 3.1.0 released and shared by link. **Not yet installed or tested on a site** |
| Development | 3.5.0, with the repaired Rovo agent and the last security fixes. Checked on the live site, also in Rovo chat. Goes to production when Junaid says yes |
| Public repository | Version 1.1.0. A fresh clone installs and passes its tests |
| Scanner download | Installed from the public link, and all four commands work |
| Website | Online |
| Video | [First overview](video/airspace-demo-draft.mp4) from December 18. The final video is made last, when Junaid says so |

The open work is in [Junaid's pending tasks](JUNAID.md) and [What is left](PLAN.md#what-is-left).

## Start here

```
cd airspace
npm install
npm run verify
```

`npm run verify` checks the types, runs all tests and proves the problem with real git merges. It must end with **Proof holds.**

On Windows, run `forge` commands in PowerShell, never in Git Bash.

| I want to | Read |
|---|---|
| Understand everything in one place | [Complete documentation](DOCUMENTATION.md) |
| See the plan, the decisions and what is left | [PLAN.md](PLAN.md) |
| Try the app as a judge would | [Judge instructions](airspace/docs/07-judge-instructions.md) |
| Know how it works inside | [Architecture](airspace/docs/02-architecture.md) |
| Submit to Devpost | [Video and submission](airspace/docs/06-video-and-submission.md) |
| Work here as an AI agent | [AGENTS.md](AGENTS.md) |
| See what Dhruv does next | [DHRUV.md](DHRUV.md) |

## Folders

| Folder | What is in it | Public |
|---|---|---|
| [airspace/](airspace) | The app, scanner, tests, demo, website and product documents | Yes, without three of our work notes |
| [tools/](tools) | `publish.mjs`, which makes the public copy | No |
| [video/](video) | Makes the demo video from real runs | No |
| [research/](research) | Atlassian basics, contest strategy, evidence, rivals, platform facts | No |

All work happens here. To update the public repository, follow [Two repositories](AGENTS.md#two-repositories).
