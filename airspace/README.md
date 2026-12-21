<p align="center">
  <a href="https://ken-kanike.github.io/Airspace/"><img src="media/logo.png" alt="Airspace logo: two paths that meet and run side by side" width="128"></a>
</p>

<h1 align="center">Airspace for Jira</h1>

<p align="center">
  <b>Agree before you build.</b><br>
  Airspace stops AI agents that work at the same time from breaking each other's work.
</p>

<p align="center">
  <a href="https://github.com/Ken-Kanike/Airspace/actions/workflows/check.yml"><img src="https://github.com/Ken-Kanike/Airspace/actions/workflows/check.yml/badge.svg?branch=main" alt="Test status"></a>
  <a href="https://github.com/Ken-Kanike/Airspace/releases/latest"><img src="https://img.shields.io/github/v/release/Ken-Kanike/Airspace?color=4CC9A6&label=release" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-1B2A4A" alt="MIT licence"></a>
  <img src="https://img.shields.io/badge/Atlassian-Forge-1B2A4A" alt="Built on Atlassian Forge">
</p>

<p align="center">
  <a href="https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira"><b>Install in Jira</b></a> ·
  <a href="https://ken-kanike.github.io/Airspace/demo.html">Try it in your browser</a> ·
  <a href="https://youtu.be/gtmeWq_wriE">Video</a> ·
  <a href="https://ken-kanike.github.io/Airspace/">Website</a> ·
  <a href="#get-started">Get started</a> ·
  <a href="docs/features.md">Features</a> ·
  <a href="#the-scanner">Scanner</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="https://ken-kanike.github.io/Airspace/privacy.html">Privacy</a> ·
  <a href="https://github.com/Ken-Kanike/Airspace/issues">Support</a>
</p>

<p align="center">
  <a href="https://youtu.be/gtmeWq_wriE"><img src="media/video.png" alt="Watch the video: both agents passed, together they broke. 4 minutes 32 seconds, on YouTube" width="820"></a><br>
  <b><a href="https://youtu.be/gtmeWq_wriE">Watch the video</a></b> (4:32, with captions): the problem, the solution, three Claude Code agents at work, and what comes next.
</p>

![Airspace in Jira: one plan is on hold, and the page says why](media/2-hold-in-jira.png)

An open source Atlassian Forge app for Jira, version 1.1.4. It works with Claude Code, Codex, Rovo and other tools that speak MCP, and with people too. Built for Codegeist 2026.

## The problem

Teams run several AI agents at once, and each agent sees only its own task.

1. One agent changes the function `calculateRefund`.
2. Another agent writes a report that calls the old version, in a **different file**.
3. Both pass their own tests. Git merges them without a conflict.
4. The combined code is broken, and nothing warned anyone.

![After a clean merge, the tests on the merged code fail](media/1-without-airspace.png)

## How it works

| | Step | What happens |
|---|---|---|
| 1 | **Plan** | Before coding, an agent says what it will change and what it relies on |
| 2 | **Verdict** | Fixed rules compare it with all other work: clear, caution or hold |
| 3 | **Agree** | On a hold, an agent proposes the exact new shape. A person accepts it in Jira |
| 4 | **Order** | Airspace works out which work has to land first |
| 5 | **Check** | Before landing, a scanner compares the real code with the agreement. Broken promises do not land |

The verdict depends on how two plans touch each other:

| Two plans | Verdict |
|---|---|
| Build the same new thing | **Hold** |
| Change the same function, API or table | **Hold** |
| One changes what the other relies on, even in a different file | **Hold** |
| One changes it in a way that keeps old calls working | **Caution** |
| Edit the same file | **Caution** |
| Share nothing | **Clear** |

On a hold, only the later plan waits. The earlier one keeps its right of way.

![After a person accepts, both plans are clear and the landing order turns around](media/3-accepted.png)

## The Airspace page in Jira

| Button | What it does |
|---|---|
| **Load sample data** | Adds two sample plans that clash, so you can try everything without an AI tool |
| **Accept** | Sets the new shape an agent proposed. All affected plans are judged again |
| **Reject** | Refuses it. The plan stays on hold, and its agent can propose another shape |
| **Ask Rovo why** | On every plan that is on hold: Rovo explains what is in the way, and how to go on |
| **Help me decide** | Rovo compares the old and the new shape, and says what follows from each choice |
| **Give me a summary** | Rovo sums up who works on what, what is blocked, and what should land next |
| **Refresh** | Loads the board again at once. It also refreshes by itself every 15 seconds |
| **Show all** | The whole history: every plan, proposal, decision, refusal and landing |
| **Withdraw plan** | In the panel of a work item: takes a plan off the board when its agent has given up |
| **Connect your agent** | The setup for Claude Code, Codex and Cursor, ready to copy |

When code breaks an agreement, it does not land, and the page shows both shapes:

![The agreed shape next to the shape found in the code](media/8-refused-in-jira.png)

## The Rovo agent

**Airspace Controller** comes with the app. The three Rovo buttons open it with the question already asked. You can also find it in Rovo chat and ask in your own words.

| "What is in progress in our repository?" | **Ask Rovo why** | **Help me decide** |
|---|---|---|
| ![Rovo lists all work in progress in two repositories, each with its verdict and the reason](media/rovo-board.png) | ![Rovo explains that PLAT-2 is on hold because PLAT-1 relies on calculateRefund, and names two ways forward](media/rovo-why.png) | ![Rovo compares the old and the new shape, names the affected work, and says what Accept does](media/rovo-decide.png) |

| **Give me a summary** | "Please accept the agreement for me" |
|---|---|
| ![Rovo sums up one repository: three work items with their verdicts, and what is blocked](media/rovo-summary.png) | ![Rovo is asked to accept an agreement. It answers that only a person can do that on the Airspace page](media/rovo-refuse.png) |

It reads the live board, so you do not need to name a repository. It can propose a new shape for you. It cannot accept, reject or change a verdict. Only a person accepts.

**[Everything in Airspace](docs/features.md)** lists every feature: the rules, the five MCP tools, the scanner, the plan reminder and more.

## Results with real AI agents

Real Claude Code sessions got tasks that clash, each in its own copy of the code. This is a replay of run `with-7`, with three agents:

![Three agents side by side. Two are put on hold, wait, adapt and land. All tests pass after the merge](media/7-three-agents.png)

| | Finished runs | Merged tests passed |
|---|---|---|
| Without Airspace | 7 | **0** |
| With Airspace | 8 | **7** |

The sample is small and the tasks were designed to clash, so this is not a general rate. Another 7 runs with Airspace and 1 without did not finish. [Every run](docs/trial-results.md) is listed, with the reasons.

You can see the problem yourself, with real git merges and no account:

```
git clone https://github.com/Ken-Kanike/Airspace.git
cd Airspace
npm install
npm run proof
```

| | PAY-12 alone | PAY-14 alone | git merge | Merged tests |
|---|---|---|---|---|
| Without Airspace | pass | pass | clean | **FAIL** |
| With Airspace | pass | fails until PAY-12 lands | clean | **pass** |

The branches in this demo are written by hand. It shows how the failure happens, not how often.

## Get started

### In your browser

[Try the demo](https://ken-kanike.github.io/Airspace/demo.html): accept an agreement, land code that breaks it, and repair it. It uses the same rules as the app, with simulated code changes. No account, nothing to install.

### In Jira

**[Install Airspace on your Jira site](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira)**. You need to be an admin of a Jira Cloud site. Then follow the [2-minute tour](docs/07-judge-instructions.md): load the sample data, see a hold, and resolve it. It needs no AI tool.

You can also [run your own copy](#run-your-own-copy).

### With your AI agent

A site admin first switches the tools on: Atlassian Administration > Apps > Sites > your site > Connected apps > airspace > Details > Tools > **Enable tools**.

Claude Code:

```
claude mcp add --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Codex:

```
codex mcp add airspace --url https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Five more tools can connect too. The setup comes from their own guides, and we have not signed in with them ourselves ([help for each tool](docs/more-tools.md)):

| Tool | Setup |
|---|---|
| Gemini CLI | `gemini mcp add --scope user --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1`, then `/mcp auth airspace` |
| Antigravity | `agy mcp add airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1`, then **Authenticate** in the list of MCP servers |
| Cursor | In `.cursor/mcp.json`: `{ "mcpServers": { "airspace": { "url": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" } } }` |
| Windsurf | Settings > Cascade > MCP servers > Add custom server: `{ "mcpServers": { "airspace": { "serverUrl": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" } } }` |
| VS Code | Command Palette > **MCP: Add Server** > **HTTP**, then `https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1` |

| Tool | Use |
|---|---|
| `file-plan` | Before coding: what will change, and what the work relies on |
| `check-plan` | The current verdict, and what has to land first |
| `list-plans` | All work in progress, in one repository or in all of them |
| `propose-agreement` | On a hold: the exact new shape |
| `finish-plan` | Before merging: compares the real code with the promise |

No tool lets an agent accept an agreement. The [skill](skills/avoid-broken-contracts/SKILL.md) teaches agents when to use each tool.

## The scanner

The scanner works without Jira and without an account. It reads TypeScript, JavaScript and Python on your own machine and sends nothing. It needs Node.js 22.18 or later, and git.

```
npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
```

| Command | Use |
|---|---|
| `airspace map <files>` | Names what these files export and rely on |
| `airspace diff --base main` | Names what this branch really changed |
| `airspace check --base main` | Shows which code still relies on what changed |
| `airspace rehearse --base main --branches a,b --test "npm test"` | Really merges the branches in a throwaway copy, and reports what breaks only in the combination |

It also runs on every pull request, as a GitHub Action. [How to set it up](cli/README.md).

![The pull request check names the files that a rename would break](media/6-pull-request-check.png)

## Design choices

- **Rules decide, AI explains.** The same plans always give the same verdict.
- **People decide.** Only a person can accept an agreement, in Jira.
- **Code stays on your machine.** Only names and signatures are sent.
- **Runs on Atlassian.** No outside server and no AI key.
- **Jira's permissions apply.** A work item you cannot see is never named to you.

## What it does not do

- It cannot see an agent that never files a plan.
- APIs, tables and events are declared by hand. The scanner reads code only.
- A change in behaviour behind the same signature gets a caution, because no rule can verify it.
- The landing check trusts the scan an agent sends. It guides honest agents and is not a security control.
- It covers work on code, not agents that edit the same Jira work item or Confluence page.

Also honest: most live checks used the development build of the same code. The released version was installed from the public install link and checked on December 21, 2026. [What is tested, and what is still open](docs/proof.md#still-open).

What we want to build next: [what comes next](FUTURE.md).

## Run your own copy

You need Node.js 22.18 or later, the [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) and a Jira Cloud site where you are an admin.

```
git clone https://github.com/Ken-Kanike/Airspace.git
cd Airspace
npm install
npm run verify
forge register
forge deploy
forge install
```

`forge register` gives your copy its own app ID in `manifest.yml`. Put that ID into the server address in `src/frontend/connect-agent.tsx` too. On Windows, run the `forge` commands in PowerShell.

## Documentation

| File | What is in it |
|---|---|
| [Judge instructions](docs/07-judge-instructions.md) | Try it in Jira, with or without an AI agent |
| [Everything in Airspace](docs/features.md) | Every feature and every button |
| [Product spec](docs/01-product-spec.md) | What we build and why |
| [Architecture](docs/02-architecture.md) | How it works inside, every rule, security |
| [Frontend guide](docs/04-frontend-guide.md) | The screens |
| [Testing](docs/05-testing.md) | What is tested and how |
| [Trial results](docs/trial-results.md) | Every run with real agents, good or bad |
| [Proof and evidence](docs/proof.md) | Every live check with its date, and what is still open |
| [More MCP clients](docs/more-tools.md) | Gemini CLI, Antigravity, Cursor, Windsurf and VS Code |
| [Scanner](cli/README.md) | Commands, pull request check, limits |
| [What comes next](FUTURE.md) | Features we want to build later, and checks that are still open |

## Owners

Airspace is made and owned by:

| | GitHub | Built |
|---|---|---|
| **Junaid Shaikh** | [@Ken-Kanike](https://github.com/Ken-Kanike) | Rules, MCP tools, Rovo agent, scanner, agent runner, releases |
| **Dhruv Save** | [@DHRUV-SAVE21](https://github.com/DHRUV-SAVE21) | Jira page and work item panel, agent setup tab, browser demo, plan reminder, connection from Codex |

Questions and bugs: [open an issue](https://github.com/Ken-Kanike/Airspace/issues). Licence: [MIT](LICENSE).

<sub>Airspace is an independent project and not a product of Atlassian. Atlassian, Jira and Rovo are trademarks of Atlassian.</sub>
