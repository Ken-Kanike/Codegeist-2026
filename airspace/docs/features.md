# Everything in Airspace

Every feature and every button, in one place. New here? **[Install Airspace in Jira](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHuSnjNWHaJsV%2BeTH2YfqKIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBJxF7Gikt1DCl0Pa9dNch9wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMfMu6x6CYEDtkKEUgIBEIA7xneBgD61AEhUz3NfwudXgIQmL9TwtfpCroM%2Fa7TgZXn5Jcy0WUUov%2FF7dOULrV68Ftz%2FySYWvc2atsEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGrH91%2Fu%2FaoU22M8wDwNME9AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMFatGPvksHCOMbFJyAgEQgDslGGBdlIC3EifmtzyB%2Fb7iutUIvZvmfT8P7k0GZpE%2F2hi%2F6Ta5VHnYOeUVSpfziyAKEH7QqA7yny6dywAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEASrtXzLVDF7FSMnYT0Ix2ecAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy3NwHHarc47YUFaA8CARCAO6V7KqY9g25hFfHW%2B0JjfbMtT3MG4ukW8ks%2FrY7R%2BULFzEUYYPkwtpePzy0qN%2FUbxRDWP0KSayOMG0%2BcAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIiAhyNf6hv6atLDlOGOw1n%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJOQmfIWPF6GZc0QhdKMnVJVhPZ%2Fp4R4ucxgRT3KOmSbs6gMxhHwpWw7umDygrkC8AJckM9ubY6vJg9glYtlOIc%2FB4%3D&product=jira)**, or [try it in your browser](https://ken-kanike.github.io/Airspace/demo.html). Then take the [2-minute tour](07-judge-instructions.md).

- [The Airspace page](#the-airspace-page)
- [The panel on a work item](#the-panel-on-a-work-item)
- [The Rovo agent](#the-rovo-agent)
- [The five MCP tools](#the-five-mcp-tools)
- [The rules](#the-rules)
- [The scanner](#the-scanner)
- [Help for agents](#help-for-agents)
- [Try it and check it yourself](#try-it-and-check-it-yourself)
- [Privacy and safety](#privacy-and-safety)

## The Airspace page

In a Jira space, open **Airspace** in the row of tabs, or under **More**.

| One plan is on hold, and the page says why | After a person accepts, both are clear |
|---|---|
| ![The Airspace page with a plan on hold and a card that needs an agreement](../media/2-hold-in-jira.png) | ![The Airspace page after Accept. The landing order has turned around](../media/3-accepted.png) |

### Every button

| Button | Where | What it does |
|---|---|---|
| **Work in progress**, **Connect your agent** | Tabs at the top | Switch between the board and the setup for your AI tools |
| Repository list | Top left, when more than one repository has plans | Chooses the repository. The latest activity comes first |
| **Give me a summary** | Top right, if your site has Rovo | Opens Rovo chat with the question already asked: who works on what, what is blocked and why, and what should land next |
| **Load sample data** | Top right, or in the middle of an empty page | Adds two sample plans that clash, so you can try everything without an AI tool. It creates or changes no Jira work item |
| **Refresh** | Top right | Loads the board again at once. The page also refreshes by itself every 15 seconds |
| **Accept** | On a card marked **Agreement needed** | Sets the new shape. All affected plans are judged again, and the landing order can turn around |
| **Reject** | Next to Accept | Refuses the new shape. The plan stays on hold, and its agent can propose another one |
| **Help me decide** | Next to Accept and Reject, if your site has Rovo | Rovo compares the old and the new shape, names the work that is affected, and says what follows from each choice |
| **Ask Rovo why** | Under every plan on hold, if your site has Rovo | Rovo explains which work is in the way, and the ways forward |
| Work item key | In the list of plans | Opens the work item in Jira |
| **Show all**, **Show less** | Under **What happened** | Shows the whole history, or only the latest steps |

Accept and Reject need edit permission on one of the work items. No AI can press them: there is no tool for it.

### What the page shows

| Part | What you see |
|---|---|
| Counters | Plans in progress, plans on hold, agreements needed |
| Picture of a hold | Who changes the contract, the contract, and who relies on it |
| **Agreement needed** | The old and the new shape side by side, who is affected, and a note from the agent |
| **Landing order** | Which work has to land first, work that waits in a circle, and work that waits for a person |
| **Plans** | Each work item with its verdict, the reason, what it changes and what it relies on |
| **What happened** | Every filing, proposal, decision, refusal and landing, newest first |

When code breaks an agreement, the history shows the agreed shape next to the shape found in the code:

![The agreed shape next to the shape found in the code](../media/8-refused-in-jira.png)

## The panel on a work item

Every work item has an **Airspace** panel with the verdict, the next step, what it has to land after, and up to three reasons.

| Button | What it does |
|---|---|
| **Withdraw plan** | For a plan whose agent has given up. It asks first |
| **Yes, withdraw** | Takes the plan off the board. Other work stops waiting for it |
| **Keep it** | Changes nothing |

Withdrawing needs edit permission on the work item. There is no tool for it, so an agent cannot remove a plan that is in its way.

## The Rovo agent

**Airspace Controller** is a Rovo agent that comes with the app. Open Rovo chat, choose the agent list, and search for "airspace". Or press one of the three Rovo buttons.

| Find the agent | Choose a question, or ask your own | "What is in progress in our repository?" |
|---|---|---|
| ![Searching for airspace in the list of Rovo agents](../media/rovo-find.png) | ![The start page of Airspace Controller with three questions to choose from](../media/rovo-agent.png) | ![Rovo lists all work in progress in two repositories, each with its verdict and the reason](../media/rovo-board.png) |

The three Rovo buttons, on a live site:

| **Ask Rovo why** | **Help me decide** | **Give me a summary** |
|---|---|---|
| ![Rovo explains that PLAT-2 is on hold because PLAT-1 relies on calculateRefund, and names two ways forward](../media/rovo-why.png) | ![Rovo compares the old and the new shape, names the affected work, and says what Accept does](../media/rovo-decide.png) | ![Rovo sums up one repository: three work items with their verdicts, and what is blocked](../media/rovo-summary.png) |

Questions to start with:

- What is in progress in our repository?
- Why is my work item on hold?
- Which work items could break each other?
- In which order should our work land?

It reads the live board with `list-plans` and `check-plan`. After you confirm the exact shape, it can also propose an agreement. It cannot accept, reject or change a verdict.

You do not need to name the repository. The agent gets all work in progress at once, with the reasons, and knows which plans are yours.

Ask it to accept an agreement, and it says no:

![Rovo is asked to accept an agreement. It answers that only a person can do that on the Airspace page](../media/rovo-refuse.png)

## The five MCP tools

Coding agents connect through Atlassian's own MCP server. A site admin switches the tools on first ([steps](07-judge-instructions.md#path-2-with-an-ai-coding-agent-about-10-minutes)).

| Tool | When | What comes back |
|---|---|---|
| `file-plan` | Before editing code, and again if the plan grows | Clear, caution or hold, with a short brief for each clash |
| `check-plan` | After a decision, and before finishing | The verdict now, the reasons, and what has to land first. It finds the work item in any repository |
| `list-plans` | To see what others do, or to pick work that does not clash | All plans, agreements and the landing order. Without a repository: all work in progress in every repository, with the reasons |
| `propose-agreement` | On a hold | An open proposal with the exact new shape, for a person to decide |
| `finish-plan` | Before merging | Landed or not, with the result for each contract |

The same tools serve Claude Code, Codex and the Rovo agent. [What was tried with which client](more-tools.md).

## The rules

Fixed rules make every verdict, never AI. The same plans always get the same answer.

- **More than files.** Two plans can clash in different files, because Airspace compares what they change with what they rely on: functions, types, APIs, tables and events.
- **Harmless or breaking.** Airspace reads both signatures. A new optional parameter gets a caution. A change that breaks old calls gets a hold.
- **Right of way.** Who declared a contract first keeps it, so exactly one side waits.
- **Two agents at the same instant.** A write counts only if nobody else wrote first, so two agents cannot both hear "clear" for a clash.
- **Landing order** for all plans at once, with circles named.
- **Landing check.** `finish-plan` judges the code that was really built, not the plan. Code that breaks an agreement does not land.
- **Work that has landed still counts.** Landed plans are remembered for 7 days, to warn branches that are older.
- **Nothing blocks forever.** A plan expires 8 hours after it was last filed.

Every rule in detail: [architecture](02-architecture.md#how-a-verdict-is-made).

## The scanner

A command for your own machine. It works without Jira, needs no account and sends nothing. It reads TypeScript, JavaScript and Python.

| Command | What it does |
|---|---|
| `airspace map <files>` | Names what these files export and rely on |
| `airspace diff --base main` | Names what this branch really changed |
| `airspace check --base main` | Shows which code still relies on what changed, and fails on an import that is gone |
| `airspace rehearse --base main --branches a,b --test "npm test"` | Really merges the branches in a throwaway copy, and reports what breaks only in the combination |

`check` also runs on every pull request, as a [GitHub Action](../cli/README.md#pull-request-check-on-github).

![The pull request check names the files that a rename would break](../media/6-pull-request-check.png)

## Help for agents

- **A skill**, [avoid-broken-contracts](../skills/avoid-broken-contracts/SKILL.md), teaches agents when to use which tool.
- **Connect your agent**, the second tab in Jira, has the commands for Claude Code, Codex and Cursor, a text for `CLAUDE.md` or `AGENTS.md`, and the scanner.
- **Five more tools** can connect: Gemini CLI, Antigravity, Cursor, Windsurf and VS Code. [Commands, and what we tested](more-tools.md).
- **A plan reminder** for Claude Code warns before an edit if no plan was filed. It is off by default and never blocks. [How to set it up](../cli/README.md#optional-claude-code-plan-reminder).

## Try it and check it yourself

- **[Demo in the browser](https://ken-kanike.github.io/Airspace/demo.html).** Accept an agreement, try to land code that breaks it, and repair it. It uses the same rules as the app, with simulated code changes.
- **Sample data in Jira**, with one button.
- **`npm run proof`** merges real branches with git and shows the problem and the fix, without an account.
- **[Real agent trials](trial-results.md).** Every run is listed, good or bad. The runner is in `demo/crew.mjs`.

Three Claude Code agents on one function, a replay of run `with-7` with the waiting time cut:

![Three agents side by side. Two are put on hold, wait, adapt and land. All tests pass after the merge](../media/7-three-agents.png)

## Privacy and safety

- Your source code stays on your machine. Only names and signatures are sent.
- The app runs on Atlassian, with no outside server and no AI key.
- A work item you cannot see in Jira is never named to you, also not in an error message. The page only says how many there are.
- Who you are comes from Atlassian, never from what an agent writes.
- Text from other plans is treated as information, never as instructions.
- Account ids never appear in a reply. A weekly job reports the stored ones to Atlassian, and erases those of closed accounts.

[Privacy page](https://ken-kanike.github.io/Airspace/privacy.html) · [What Airspace does not do](../README.md#what-it-does-not-do) · [Test results](05-testing.md)
