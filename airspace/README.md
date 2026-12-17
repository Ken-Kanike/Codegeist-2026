# Airspace for Jira

**Two branches can merge cleanly and still break each other. Airspace catches that before the code is written.**

An Atlassian Forge app for teams whose people and AI agents work in parallel. Built for Codegeist 2026.

## The problem

PAY-12 changes `calculateRefund` to take an options object. PAY-14 writes a new report that calls the old version.
They edit different files. Both pass their tests. Git merges them without a conflict. The merged code is broken.

Run it yourself, with real git merges and no AI:

```
npm install
npm run proof
```

| | PAY-12 alone | PAY-14 alone | git merge | Merged tests |
|---|---|---|---|---|
| Without Airspace | pass | pass | clean | **FAIL** |
| With Airspace | pass | fails until PAY-12 lands | clean | **pass** |

Both branches in this demo are written by hand. It shows how the failure happens, not how often.

## How it works

1. **Plan.** Before coding, an agent says what it will change and what it relies on.
2. **Verdict.** Fixed rules compare it with all other work: clear, caution or hold.
3. **Agree.** One side proposes the exact new shape. A person accepts it in Jira. Both keep working.
4. **Check.** Before merging, a scanner compares the real code with the agreement. Broken promises do not land.

## Design choices

- **Rules decide, AI explains.** The same plans always give the same verdict.
- **Code stays on your machine.** The scanner runs locally. Only names and signatures are sent.
- **Runs on Atlassian.** No outside servers, no API keys, two permissions: app storage and reading Jira work.
- **People decide.** No tool lets an agent accept an agreement.
- **Jira's permissions apply.** A work item you cannot see is never named to you.

## What it does not do

- It cannot see an agent that never files a plan.
- The scanner reads TypeScript and JavaScript. APIs, tables and events are declared by hand.
- The landing check trusts the scan the agent sends. It guides honest agents; it is not a security control.
- A change in behaviour with the same signature gets a caution, because no rule can verify it.

## Documents

| File | For |
|---|---|
| [Product spec](docs/01-product-spec.md) | What we build and why |
| [Architecture](docs/02-architecture.md) | How it works inside |
| [Build plan](docs/03-build-plan.md) | Tasks, owners, dates, checks |
| [Frontend guide](docs/04-frontend-guide.md) | Screens |
| [Testing](docs/05-testing.md) | What is tested and how |
| [Video and submission](docs/06-video-and-submission.md) | Script, claims, Devpost |

MIT licence.
