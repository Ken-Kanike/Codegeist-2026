# Architecture

## Overview

```
Claude Code / Codex / Cursor          Person in Jira          Rovo Chat
        |  (MCP, OAuth)                     |                     |
        v                                   v                     v
  mcp.atlassian.com/forge/<appId>     Page and panel       Airspace Controller
        |                                   |                     |
        +------------- Forge functions (src/index.ts) ------------+
                                |
                       src/service.ts     checks input, permissions, redaction
                        /            \
            src/core/ (pure rules)    src/jira.ts (runs as the user)
                        |
                  src/store.ts   one document per repository, in Forge storage

On the developer's machine:  cli/airspace.mjs  reads code, prints contract names
```

## Parts

| File | Job | Rule |
|---|---|---|
| `src/core/contracts.ts` | Cleans and names contracts | Pure |
| `src/core/engine.ts` | Verdicts, agreements, landing check | Pure |
| `src/core/compat.ts` | Decides whether old calls keep working with a new shape | Pure. In doubt it says breaking |
| `src/core/order.ts` | Safe landing order for all plans, and circular waits | Pure |
| `src/core/timeline.ts` | Remembers the last 50 events for the page | Pure. Never influences a verdict |
| `src/core/privacy.ts` | Finds and erases account ids on a board | Pure |
| `src/privacy.ts` | Weekly cleanup and report of account ids to Atlassian | Sends account ids to Atlassian only |
| `src/store.ts` | Saves the board without losing updates | Only file that touches storage |
| `src/jira.ts` | Work item lookups, permission checks, redaction | Always runs as the user |
| `src/service.ts` | One implementation behind all three entrances | No Forge imports, so it can be tested |
| `src/index.ts` | Connects Forge to the service | No logic |
| `cli/` | Scanner, pull request check, merge rehearsal | Never sends anything |
| `skills/avoid-broken-contracts/` | Teaches agents the workflow | Works with Rovo and other agents |

## How a verdict is made

For each other live plan:

| Situation | Level |
|---|---|
| I change something they rely on, or they change something I rely on | hold for the later one, caution for the earlier |
| Both change the same contract, or both create it | hold for the later one, caution for the earlier |
| An accepted agreement covers it and the plan matches | clear, with the agreed shape in the brief |
| The plan no longer matches the agreement | treated as not agreed |
| Only behaviour changes, not the signature | caution |
| The signature changes, but old calls keep working | caution |
| I rely on something they are still creating | caution |
| Same file | caution, because git will show it |
| Same name in another file | caution, "check whether you mean the same thing" |
| They landed a change while I was working | caution, with the final shape |
| They landed code that uses what I am about to break | caution, with their files |

The verdict is the worst level found.

**Right of way.** Each contract on a plan remembers when it was first declared. The earlier one wins. A contract added later joins at the back, so nobody can jump the queue by editing a plan. Ties are broken by work item key. Exactly one side waits.

**Compatible changes.** For functions in TypeScript and Python, and TypeScript interfaces, the two shapes are parsed and compared. Inputs may become wider and results narrower. New parameters must be optional. In Python the names must stay too, because callers may use them. A shape that cannot be read counts as breaking. This compares text: it does not look up what a named type contains.

**Judging what was built.** The landing check replaces the planned shape with the scanned one before it decides. So a plan that promised a harmless change cannot land a breaking one. If other work relies on that contract, a scan is required.

**Landing order.** Every active plan is sorted at once. Work that relies on an agreed or new contract comes after the work that delivers it. A breaking change nobody agreed to comes after the work it would break. Plans that wait for each other in a circle are named, so a person can split one. Plans that wait for a person to accept or reject are named too.

**Merge rehearsal.** `airspace rehearse` merges real branches in a temporary git worktree. It compares type errors and broken imports with those of each branch alone, and reports only what the combination adds. With `--test` it also runs the tests.

**Landing while a proposal is open.** A plan that relies on a contract cannot land while another active plan changes that contract and a proposed shape for it is still undecided. After a reject it can land. After an accept it waits for the change to land first. Otherwise code for the old shape could land just before a person accepts the new one.

**Work that has already landed.** Two cases need care, because a branch may be older than the main branch:

- You make a breaking change, and work that landed meanwhile still uses the old shape. Your change lands only after you file again and list one of that work's files. This shows that you took on its calls.
- Work you rely on landed with a new shape after you filed. You land only after you file again.

Both are an acknowledgement, not a proof. The tests and the merge rehearsal are the proof. Real agents found the first case in trial run `with-9`.

A proposal closes by itself once the change has landed, or once only one side is still active.

**What happened.** Every filing, proposal, decision, landing and refusal is kept as an event, in the same write as the change itself. The page shows them. Agents do not get them, because they do not need them. An event holds no account id, and events of hidden work are left out. When code breaks an agreement, the event keeps the agreed and the real shape, so the page can show both.

**Reading what agents write.** `{ a: A; b: B }`, `{ a: A, b: B }` and `{ a: A; b: B; }` are the same shape. A remark behind a contract name, such as `code:src/calc.ts#total (agreed)`, is cut off. Real agents wrote both, and both once led to a wrong answer.

**Rovo buttons.** The page opens Rovo chat with our agent and a ready question. Rovo reads the board through the same tools. It explains. It cannot accept, reject or change a verdict.

**When nobody names a repository.** People ask "what is in progress in our repository?", and an AI then makes a name up. So `list-plans` without a repository, or with a wrong one, covers up to 8 repositories with active work: each plan with its verdict, the reasons, what it changes and relies on, and whether the caller filed it. `check-plan` without a repository finds the work item by itself.

**Withdrawing a plan.** If an agent stops for good, its plan would hold others until it expires. A person with edit permission on the work item can withdraw it in the panel. There is no MCP tool for this, so an agent cannot remove a plan that is in its way. A landed plan cannot be withdrawn.

**Time limits.** An active plan expires 8 hours after it was last filed. Landed plans are remembered for 7 days, to warn work that was already under way.

**Account ids.** We store the id of whoever filed a plan or decided an agreement, because only that person may change the plan. A weekly job looks after them, with the permission `report:personal-data`. It deletes expired plans, reports the remaining ids to Atlassian and erases the ids of closed accounts. The plans themselves stay until they expire, so other work is still protected.

## Two agents at the same instant

Each repository has one stored document with a revision number. A write succeeds only if the revision has not changed. If it has, we reload, judge again, and retry up to 6 times. So two agents cannot both be told "clear" for a clash. Tested with a stand-in for Forge storage, and live: two real sessions filed clashing plans within a second, and exactly one went on hold, in 4 of 4 tries.

## Security

| Risk | Answer |
|---|---|
| An agent claims to be someone else | Identity comes from Forge, never from tool inputs |
| Leaking a restricted work item | Lookups run as the user. Hidden keys are replaced in every reply and every error. Nobody learns whether a hidden work item has a plan. If Jira does not answer, we hide |
| Instructions hidden in another plan's text | Control characters removed, length capped, quoted in briefs, and the skill and agent are told to treat it as data |
| An agent approving its own agreement | Accepting is only possible on the Jira page, with edit permission on one of the work items |
| Someone replacing another person's plan | Only the person who filed a plan can change or finish it. Withdrawing needs edit permission on the work item |
| Source code leaving the machine | The scanner prints names and signatures only |

Known limits: anyone who can use the app on a site can see repository names and contract names. Signatures can contain names you consider private. Do not declare them if so.

**Known library warning.** On December 18, 2026, `npm audit` reports 8 high findings. All come from one package, `prosemirror-view`, inside Atlassian's own `@forge/react` and `@forge/bridge`. The problem is in pasting into a rich text editor, and Airspace has no text editor. The suggested fix installs much older Forge packages, so we wait for Atlassian's update.

## Limits we designed around

| Limit | Our use |
|---|---|
| 240 KiB per stored value | About 100 typical plans per repository (estimate). 200 files and 60 contracts per plan |
| Tool inputs can only be text, numbers or true/false | Lists are sent as one item per line |
| 255 characters per tool description (enforced by the CLI, missing from the docs) | Details live in the skill |
| Agents started by Jira automation can only call read tools | `check-plan` and `list-plans` are read tools |
| 0.1 GB of free storage writes a month | One write per filing. One scheduled job, once a week |
