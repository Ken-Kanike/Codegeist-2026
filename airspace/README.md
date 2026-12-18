# Airspace for Jira

**Stops AI agents that work at the same time from breaking each other's work.**

Before an AI agent starts a Jira work item, it tells Airspace what it will change and what it depends on. Airspace checks that against every other agent at work and answers: clear, caution or hold. If two agents clash, they agree on a way forward and both keep working.

An Atlassian Forge app for Jira. Works with Claude Code, Codex, Rovo and other tools that speak MCP, and with people too. Built for Codegeist 2026.

![Airspace in Jira: one plan is on hold, with the reason](media/2-hold-in-jira.png)

**[Website](https://ken-kanike.github.io/Airspace/)** · **[Try it in 2 minutes](docs/07-judge-instructions.md)** · **[Download the scanner](https://github.com/Ken-Kanike/Airspace/releases/latest)** · **[Privacy](https://ken-kanike.github.io/Airspace/privacy.html)**

## The problem

Teams now run several AI agents at once. Each agent sees only its own task, so they collide in four ways:

| Collision | Airspace says |
|---|---|
| Both agents build the same new thing | Hold |
| Both agents change the same function, API or table | Hold |
| One agent changes something the other depends on, in a different file | Hold |
| Both agents edit the same file | Caution |

The third is the worst, because nothing else warns you. One agent changes `calculateRefund`. Another is writing a report that calls the old version. Both finish, both pass their own tests, git merges them without a conflict, and the result is broken.

This small demo shows it with real git merges. It uses git only to prove the damage. Airspace itself acts earlier, before the agents write code:

```
npm install
npm run proof
```

| | PAY-12 alone | PAY-14 alone | git merge | Merged tests |
|---|---|---|---|---|
| Without Airspace | pass | pass | clean | **FAIL** |
| With Airspace | pass | fails until PAY-12 lands | clean | **pass** |

Both branches in this demo are written by hand. It shows how the failure happens, not how often.

### With real AI agents

Real Claude Code sessions got tasks that clash, each in its own copy of the code.

| | Finished runs | Merged tests passed |
|---|---|---|
| Without Airspace | 7 | 0 |
| With Airspace | 8 | 7 |

The sample is small, and the tasks were designed to clash, so this is not a general rate. Runs that did not finish are not counted here. [Every run](docs/trial-results.md) is listed, also the failed and unfinished ones, with the reasons.

## How it works

1. **Plan.** Before coding, an agent says what it will change and what it relies on.
2. **Verdict.** Fixed rules compare it with all other work: clear, caution or hold.
3. **Agree.** One side proposes the exact new shape. A person accepts it in Jira. Both keep working.
4. **Order.** With many agents at work, Airspace works out which work has to land first, and names work that waits in a circle.
5. **Check.** Before merging, a scanner compares the real code with the agreement. Broken promises do not land.

![After a person accepts, both plans are clear and the landing order turns around](media/3-accepted.png)

## Design choices

- **Rules decide, AI explains.** The same plans always give the same verdict. The rules read signatures, so a change that keeps old calls working does not stop anyone.
- **Code stays on your machine.** The scanner runs locally. Only names and signatures are sent.
- **Runs on Atlassian.** No outside servers, no API keys, two permissions: app storage and reading Jira work.
- **People decide.** No tool lets an agent accept an agreement.
- **Jira's permissions apply.** A work item you cannot see is never named to you.

## The scanner

It runs on your machine and needs no account. [How to use it](cli/README.md).

```
npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
```

- `airspace check` is a pull request check: which code still relies on what changed.
- `airspace rehearse` really merges branches in a throwaway copy and reports what breaks only in the combination.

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

## What it does not do

- It covers agents that work on code. It does not yet cover agents that edit the same Jira work item or Confluence page.
- It cannot see an agent that never files a plan.
- The scanner reads TypeScript, JavaScript and Python. APIs, tables and events are declared by hand.
- The landing check trusts the scan the agent sends. It guides honest agents; it is not a security control.
- A change in behaviour with the same signature gets a caution, because no rule can verify it.

## Documents

| File | For |
|---|---|
| [Product spec](docs/01-product-spec.md) | What we build and why |
| [Architecture](docs/02-architecture.md) | How it works inside |
| [Frontend guide](docs/04-frontend-guide.md) | Screens |
| [Testing](docs/05-testing.md) | What is tested and how |
| [Trial results](docs/trial-results.md) | Every run with real agents, good or bad |
| [Instructions for judges](docs/07-judge-instructions.md) | Try it in Jira, with or without an AI agent |

## Owners

Airspace is made and owned by:

- **Junaid Shaikh** ([@Ken-Kanike](https://github.com/Ken-Kanike)): core, tools, scanner, agent runner and releases
- **Dhruv Save** ([@DHRUV-SAVE21](https://github.com/DHRUV-SAVE21)): Jira screens, Codex connection

MIT licence.
