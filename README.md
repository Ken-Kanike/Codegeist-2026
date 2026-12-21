<p align="center"><a href="https://ken-kanike.github.io/Airspace/"><img src="airspace/media/logo.png" alt="Airspace logo: two paths that meet and run side by side" width="128"></a></p>

<h1 align="center">Airspace for Jira</h1>

<p align="center"><b>Agree before you build.</b><br>Airspace stops AI agents that work at the same time from breaking each other's work.</p>

<p align="center">
<a href="https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira"><b>Install in Jira</b></a> ·
<a href="https://ken-kanike.github.io/Airspace/demo.html">Try it in your browser</a> ·
<a href="https://youtu.be/gtmeWq_wriE">Video</a> ·
<a href="https://ken-kanike.github.io/Airspace/">Website</a> ·
<a href="https://github.com/Ken-Kanike/Airspace/releases/latest">Scanner download</a> ·
<a href="DOCUMENTATION.md">Complete documentation</a>
</p>

<p align="center">
  <a href="https://youtu.be/gtmeWq_wriE"><img src="airspace/media/video.png" alt="Watch the video: both agents passed, together they broke. 4 minutes 32 seconds, on YouTube" width="820"></a><br>
  <b><a href="https://youtu.be/gtmeWq_wriE">Watch the video</a></b> (4:32, with captions): the problem, the solution, three Claude Code agents at work, and what comes next.
</p>

![Airspace in Jira: one plan is on hold, and the page says why](airspace/media/2-hold-in-jira.png)

An open source Atlassian Forge app for Jira, version 1.1.4. It works with Claude Code, Codex, Rovo and other tools that speak MCP, and with people too. Built for Codegeist 2026, Apps for Software Teams.

> This is the **development repository**: the app, its tests, the evidence, the video and our plans. If you only want to use Airspace, the [Airspace repository](https://github.com/Ken-Kanike/Airspace) is easier to read. It is a copy of the folder [airspace/](airspace).

## The problem

Teams run several AI agents at once, and each agent sees only its own task.

1. One agent changes the function `calculateRefund`.
2. Another agent writes a report that calls the old version, in a **different file**.
3. Both pass their own tests. Git merges them without a conflict.
4. The combined code is broken, and nothing warned anyone.

![After a clean merge, the tests on the merged code fail](airspace/media/1-without-airspace.png)

## How it works

| | Step | What happens |
|---|---|---|
| 1 | **Plan** | Before coding, an agent says what it will change and what it relies on |
| 2 | **Verdict** | Fixed rules compare it with all other work: **clear**, **caution** or **hold** |
| 3 | **Agree** | On a hold, an agent proposes the exact new shape. A person accepts it in Jira |
| 4 | **Order** | Airspace works out which work has to land first |
| 5 | **Check** | Before landing, a scanner compares the real code with the agreement. Broken promises do not land |

| After a person accepts, both plans are clear | Code that breaks the agreement does not land |
|---|---|
| ![Both plans are clear, and the landing order has turned around](airspace/media/3-accepted.png) | ![The agreed shape next to the shape found in the code](airspace/media/8-refused-in-jira.png) |

Rules decide and AI only explains. Source code stays on the developer's machine. The app runs on Atlassian, with no outside server and no AI key.

## Three Claude agents on one function

Three Claude Code agents start at the same moment, each with its own work item and its own copy of the code. Two are put on hold, wait, adapt and land. All tests pass after the merge. This is a replay of run `with-7`, with the waiting time cut.

![Three agents side by side in the terminal. The last line says that all work is merged and the tests pass](airspace/media/7-three-agents.png)

## The Rovo agent

**Airspace Controller** comes with the app. Three buttons open it with the question already asked. You can also find it in Rovo chat and ask in your own words. It explains and can propose a new shape. It cannot accept, reject or change a verdict.

| "What is in progress in our repository?" | **Ask Rovo why** | **Help me decide** |
|---|---|---|
| ![Rovo lists all work in progress in two repositories, each with its verdict and the reason](airspace/media/rovo-board.png) | ![Rovo explains why PLAT-2 is on hold, and names two ways forward](airspace/media/rovo-why.png) | ![Rovo compares the old and the new shape, and says what Accept does](airspace/media/rovo-decide.png) |

| **Give me a summary** | "Please accept the agreement for me" |
|---|---|
| ![Rovo sums up one repository: three work items with their verdicts](airspace/media/rovo-summary.png) | ![Rovo answers that only a person can accept, on the Airspace page](airspace/media/rovo-refuse.png) |

## Everything we have built

| Part | What it does | Where |
|---|---|---|
| Rules engine | Verdicts, right of way, agreements, landing check, landing order. Pure and tested | [src/core](airspace/src/core) |
| Five MCP tools | `file-plan`, `check-plan`, `list-plans`, `propose-agreement`, `finish-plan`, for Claude Code, Codex and others | [manifest.yml](airspace/manifest.yml) |
| Rovo agent | Explains a hold, helps with a decision, gives a summary | [manifest.yml](airspace/manifest.yml) |
| Agent skill | Teaches any agent the workflow | [SKILL.md](airspace/skills/avoid-broken-contracts/SKILL.md) |
| Jira page | Plans, verdicts, agreements, landing order, history, sample data, agent setup | [src/frontend](airspace/src/frontend) |
| Work item panel | The verdict on each work item, with a way to withdraw a stuck plan | [panel.tsx](airspace/src/frontend/panel.tsx) |
| Scanner | Reads TypeScript, JavaScript and Python. Commands: `map`, `diff`, `check`, `rehearse` | [cli](airspace/cli) |
| Pull request check | A GitHub Action that names the code a change would break ([picture](airspace/media/6-pull-request-check.png)) | [action.yml](airspace/cli/action.yml) |
| Plan reminder | Optional, for Claude Code. Warns before an edit when no plan was filed | [features](airspace/docs/features.md) |
| Browser demo | The real rules in a web page, with no account | [site](airspace/site) |
| Agent runner | Runs real AI agents on clashing tasks, with and without Airspace, and replays the runs | [demo](airspace/demo) |

**[Every feature and every button](airspace/docs/features.md)**, explained one by one.

## Results with real AI agents

Real Claude Code sessions got tasks that clash, each in its own copy of the code.

| | Finished runs | Merged tests passed |
|---|---|---|
| Without Airspace | 7 | **0** |
| With Airspace | 8 | **7** |

The sample is small and the tasks were designed to clash, so this is not a general rate. Another 7 runs with Airspace and 1 without did not finish. [Every run](airspace/docs/trial-results.md) is listed, with the reasons. [Proof and evidence](airspace/docs/proof.md) lists every live check with its date.

## Get started

**In your browser:** [the demo](https://ken-kanike.github.io/Airspace/demo.html). No account, nothing to install.

**In Jira:** [install Airspace on your Jira site](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira). You need to be an admin of a Jira Cloud site. Then follow the [2-minute tour](airspace/docs/07-judge-instructions.md).

**With your AI agent:** a site admin first switches the tools on under Atlassian Administration > Apps > Sites > your site > Connected apps > airspace > Details > Tools > **Enable tools**. Then run one of these:

```
claude mcp add --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
codex mcp add airspace --url https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Five more tools can connect too. The setup comes from their own guides, and we have not signed in with them ourselves ([help for each tool](airspace/docs/more-tools.md)):

| Tool | Setup |
|---|---|
| Gemini CLI | `gemini mcp add --scope user --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1`, then `/mcp auth airspace` |
| Antigravity | `agy mcp add airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1`, then **Authenticate** in the list of MCP servers |
| Cursor | In `.cursor/mcp.json`: `{ "mcpServers": { "airspace": { "url": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" } } }` |
| Windsurf | Settings > Cascade > MCP servers > Add custom server: `{ "mcpServers": { "airspace": { "serverUrl": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" } } }` |
| VS Code | Command Palette > **MCP: Add Server** > **HTTP**, then `https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1` |

**The scanner, without Jira:**

```
npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
```

## Work on the code

You need Node.js 22.18 or later, and git.

```
cd airspace
npm install
npm run verify
```

`npm run verify` checks the types, runs all 175 tests and proves the problem with real git merges. It must end with **Proof holds.** On Windows, run `forge` commands in PowerShell, never in Git Bash. To deploy your own copy, see [run your own copy](airspace/README.md#run-your-own-copy).

| Folder | What is in it |
|---|---|
| [airspace/](airspace) | The app, scanner, tests, demo, website and product documents |
| [tools/](tools) | `publish.mjs`, which makes the copy for the [Airspace repository](https://github.com/Ken-Kanike/Airspace) |
| [video/](video) | Makes the demo video from real runs |
| [research/](research) | Atlassian basics, the problem, evidence, platform facts |

## Documentation

| I want to | Read |
|---|---|
| Understand it in under 5 minutes | [Watch the video](https://youtu.be/gtmeWq_wriE) |
| Understand everything in one place | [Complete documentation](DOCUMENTATION.md) |
| See every feature and button | [Everything in Airspace](airspace/docs/features.md) |
| Try the app | [Testing instructions for judges](airspace/docs/07-judge-instructions.md) |
| Know how it works inside, and how it is secured | [Architecture](airspace/docs/02-architecture.md) |
| See what is tested, and how | [Testing](airspace/docs/05-testing.md) |
| Check our results | [Proof and evidence](airspace/docs/proof.md) and [every agent run](airspace/docs/trial-results.md) |
| Use the scanner | [Scanner guide](airspace/cli/README.md) |
| Connect Gemini CLI, Antigravity, Cursor, Windsurf or VS Code | [More MCP clients](airspace/docs/more-tools.md) |
| See what we want to build next | [What comes next](FUTURE.md) |
| See the plan, the decisions and what is left | [PLAN.md](PLAN.md) |
| Work here as an AI agent | [AGENTS.md](AGENTS.md) |

## What it does not do

- It cannot see an agent that never files a plan.
- APIs, tables and events are declared by hand. The scanner reads code only.
- A change in behaviour behind the same signature gets a caution, because no rule can verify it.
- The landing check trusts the scan an agent sends. It guides honest agents and is not a security control.
- Most live checks used the development build of the same code. The released version was installed from the public install link and checked on December 21, 2026.

## Owners

| | GitHub | Built |
|---|---|---|
| **Junaid Shaikh** | [@Ken-Kanike](https://github.com/Ken-Kanike) | Rules, MCP tools, Rovo agent, scanner, agent runner, tests, website, video, releases |
| **Dhruv Save** | [@DHRUV-SAVE21](https://github.com/DHRUV-SAVE21) | Jira page and work item panel, agent setup tab, browser demo, plan reminder, connection from Codex |

Questions and bugs: [open an issue](https://github.com/Ken-Kanike/Airspace/issues). Licence: [MIT](airspace/LICENSE).

<sub>Airspace is an independent project and not a product of Atlassian. Atlassian, Jira and Rovo are trademarks of Atlassian.</sub>
