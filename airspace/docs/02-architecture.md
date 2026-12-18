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
| `src/store.ts` | Saves the board without losing updates | Only file that touches storage |
| `src/jira.ts` | Work item lookups, permission checks, redaction | Always runs as the user |
| `src/service.ts` | One implementation behind all three entrances | No Forge imports, so it can be tested |
| `src/index.ts` | Connects Forge to the service | No logic |
| `cli/` | Scanner | Never sends anything |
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
| I rely on something they are still creating | caution |
| Same file | caution, because git will show it |
| Same name in another file | caution, "check whether you mean the same thing" |
| They landed while I was working | caution, with the final shape |

The verdict is the worst level found.

**Right of way.** Each contract on a plan remembers when it was first declared. The earlier one wins. A contract added later joins at the back, so nobody can jump the queue by editing a plan. Ties are broken by work item key. Exactly one side waits.

**Landing while a proposal is open.** A plan that relies on a contract cannot land while another active plan changes that contract and a proposed shape for it is still undecided. After a reject it can land. After an accept it waits for the change to land first. Otherwise code for the old shape could land just before a person accepts the new one.

**Time limits.** An active plan expires 8 hours after it was last filed. Landed plans are remembered for 7 days, to warn work that was already under way.

## Two agents at the same instant

Each repository has one stored document with a revision number. A write succeeds only if the revision has not changed. If it has, we reload, judge again, and retry up to 6 times. So two agents cannot both be told "clear" for a clash. Tested with a stand-in for Forge storage; the live test is check 7 in the build plan.

## Security

| Risk | Answer |
|---|---|
| An agent claims to be someone else | Identity comes from Forge, never from tool inputs |
| Leaking a restricted work item | Lookups run as the user. Hidden keys are replaced in every reply. If Jira does not answer, we hide |
| Instructions hidden in another plan's text | Control characters removed, length capped, quoted in briefs, and the skill and agent are told to treat it as data |
| An agent approving its own agreement | Accepting is only possible on the Jira page, with edit permission on one of the work items |
| Someone replacing another person's plan | Only the person who filed a plan can change or finish it |
| Source code leaving the machine | The scanner prints names and signatures only |

Known limits: anyone who can use the app on a site can see repository names and contract names. Signatures can contain names you consider private. Do not declare them if so.

## Limits we designed around

| Limit | Our use |
|---|---|
| 240 KiB per stored value | About 100 typical plans per repository (estimate). 200 files and 60 contracts per plan |
| Tool inputs can only be text, numbers or true/false | Lists are sent as one item per line |
| 255 characters per tool description (enforced by the CLI, missing from the docs) | Details live in the skill |
| Agents started by Jira automation can only call read tools | `check-plan` and `list-plans` are read tools |
| 0.1 GB of free storage writes a month | One write per filing, no scheduled jobs |
