# Gaps and ideas: what rivals have, and what we could build

Read the [December 19 competitor notes](#competitor-notes) for current findings and the three recommended next steps. The original brief below preserves the [assignment](../DHRUV.md#part-7-look-at-the-competitors) and [background](06-rivals-and-angle.md).

The December 17–18 comparison below predates the hands-on playground check and the five feature branches.

## Links to study

**Start here: Chantiers en collision.** It is the closest rival: same contest, same category, same bonus prize. Give it half of your time.

| What | Link |
|---|---|
| Code | https://github.com/Tradoooo/chantiers-en-collision |
| Live demo, no install | https://tradoooo.github.io/chantiers-en-collision/ |
| Demo video | https://tradoooo.github.io/chantiers-en-collision/assets/demo.mp4 |
| Their steps for judges | https://github.com/Tradoooo/chantiers-en-collision/blob/HEAD/docs/JUDGES.md |
| Their pitch | https://github.com/Tradoooo/chantiers-en-collision/blob/HEAD/docs/PITCH.md |
| Their live proofs | https://github.com/Tradoooo/chantiers-en-collision/blob/HEAD/docs/PROOFS.md |
| How it works inside | https://github.com/Tradoooo/chantiers-en-collision/blob/HEAD/docs/ARCHITECTURE.md |
| All their documents | https://github.com/Tradoooo/chantiers-en-collision/blob/HEAD/docs/INDEX.md |
| Newest changes | https://github.com/Tradoooo/chantiers-en-collision/commits |
| Sample repository | https://github.com/BaptisteFaisy/billing-demo |
| Their open protocol | https://github.com/BaptisteFaisy/open-footprint-protocol |

**Then these.** They solve a problem close to ours.

| Project | Links | In Codegeist? | Why look at it |
|---|---|---|---|
| Blast Radius | [Code](https://github.com/venkatarohithpesala/blast-radius), [video](https://youtu.be/W-1lKN9PBps) | Yes | Closest in idea: breaking API changes, and teams that have to agree |
| Lanemate | [Code](https://github.com/lxcky77/Lanemate) | Yes | Warns when two pull requests touch the same file or ticket |
| Context Preflight | [Code](https://github.com/bkuertuel/context-preflight) | Not checked | Checks if one work item is safe to start |
| Contrail | [Code](https://github.com/mikey92/contrail) | No | Clearance for agents per file or function, on its own git platform |
| Switchman | [Article](https://dev.to/switchmandev/what-is-agentic-drift-and-why-its-the-silent-killer-of-parallel-ai-coding-sessions-5eeb) | No | Looks for mismatches after the sessions end |
| AgentSCM | [Page](https://www.everydev.ai/tools/agentscm) | No | Collisions between agents, outside Jira |

**Only a quick look.** Other Codegeist entries with a different problem. Look at how they present themselves: [Clearance](https://github.com/MaharMuavia/clearance), [ShipGuard Context](https://github.com/N-Tien-L/shipguard-context), [Kept](https://github.com/saisharandomakonda/kept). More are in the [contest strategy](02-hackathon-strategy.md#what-competitors-are-building).

## What they have and we do not

| What | Who has it | Do we need it? |
|---|---|---|
| A demo in the browser, with no install and no Jira | Chantiers en collision | **Yes.** It is the easiest way for a judge to understand us |
| Hooks that notice every file an agent edits, even if the agent says nothing | Chantiers en collision | **Maybe.** Our biggest limit is an agent that never files a plan |
| Tested setups for more tools: OpenCode, and a watcher for any editor | Chantiers en collision | **Maybe.** We tested Claude Code and Codex |
| A page that lists live proofs with dates | Chantiers en collision | **Yes, small.** We have the results, but not on one page |
| A map of the work in Jira | Chantiers en collision | **Maybe.** Only if it explains a hold better than our list |
| Templates for GitLab and Bitbucket pipelines | Chantiers en collision | Later |
| Breaking changes in OpenAPI files | Blast Radius | Later. We declare APIs by hand |
| 16 MCP tools | Chantiers en collision | **No.** Five tools are easier for an agent to use well |

## What we have and they do not show

| What | Why it matters |
|---|---|
| A hold for a break with no shared file | Chantiers en collision lists this case as work for after the contest |
| An agreement on the exact new shape, accepted by a person | Both agents can go on working |
| A landing check of the real code against the agreement | A promise is worth something only if it is checked |
| `rehearse`: a real merge in a throwaway copy | Finds what breaks only in the combination |
| Published runs with real agents, including the bad ones | Nobody has to believe us |

Chantiers en collision had no public push after November 14, 2026. Look again on Sunday, December 20.

## Ideas to build, best first

Each one fits on its own branch. Take one, finish it, then take the next.

| # | Idea | Branch | Where | Finished when |
|---|---|---|---|---|
| 1 | **Try it in the browser.** A page where you choose two plans and see the verdict, press Accept, and see the landing order change. It uses the real rules from `src/core/`, not a copy | `dhruv/browser-demo` | `airspace/site/` | It works on a phone, sends nothing anywhere, and gives the same verdicts as the app |
| 2 | **Proof page.** One page with every live check: date, what we did, what happened, picture | `dhruv/proof-page` | `airspace/docs/` | Every line links to a result that exists |
| 3 | **More tools.** Try Cursor and one other MCP tool, and write down the exact steps | `dhruv/more-tools` | `airspace/docs/` | Someone else can follow the steps. A tool that does not work is also a result |
| 4 | **Reminder for agents.** A hook for Claude Code that warns when an agent edits code and has not filed a plan | `dhruv/plan-reminder` | `airspace/skills/`, `airspace/cli/` | It warns only, never blocks, and can be switched off |
| 5 | **Picture of a hold.** In the Jira page, show which plan changes a contract and which plans rely on it | `dhruv/hold-picture` | `airspace/src/frontend/` | Clear in light and dark mode, with UI Kit only |

Ask Junaid before you start 4 or 5. They touch parts he may be changing.

## Competitor notes

**December 19, 2026 · Internal review for Junaid and Dhruv**

**Recommendation.** Extend the existing browser demo by one decision. After accepting the agreement, try to land a different signature. Show the rejected change, then repair it and land the plans in order. This connects the agreement to an observable result. First confirm the judges can install the released app.

### What was checked

The [link in the guide](https://codegeist.devpost.com/project-gallery) opens the 2024 contest. The [2026 gallery](https://codegeist2026.devpost.com/project-gallery) said it was unpublished. Public Devpost search surfaced [Lease](https://devpost.com/software/lease). This is a shortlist, not a complete ranking.

Dates below identify default branch commits observed on December 19, not release dates. A gap means the reviewed material did not demonstrate the capability. Only Chantiers received an interactive test. No accounts, competitor installs or private examples were used.

| Project and source | Latest change observed | What it does well | What remains unclear or outside its scope | Before Monday |
|---|---|---|---|---|
| [Chantiers en collision](https://github.com/Tradoooo/chantiers-en-collision) | [Nov 14](https://github.com/Tradoooo/chantiers-en-collision/commit/a6125e95) refreshed proof records | A judge can explore work across a sprint, see a collision and try another task. A watcher helps when an agent forgets to declare work. | Its [specification](https://github.com/Tradoooo/chantiers-en-collision/blob/main/docs/SPEC.md) puts cross-file symbol conflicts in CC-26, priority C, after the contest. | Show the two distinct file paths and the shared function together. |
| [Blast Radius](https://github.com/venkatarohithpesala/blast-radius) | [Dec 13](https://github.com/venkatarohithpesala/blast-radius/commit/a38528db) corrected a study citation | Compares OpenAPI revisions, identifies registered consumers and waits for acknowledgements from affected owners in Bitbucket. | The example begins with a PR and depends on registered usage. Early coordination between two local function edits was not shown. | Explain who relies on the change. Defer OpenAPI parsing. |
| [Lanemate](https://github.com/lxcky77/Lanemate) | [Dec 13](https://github.com/lxcky77/Lanemate/commit/deeb5bdd) beta.5 release work | Gives both PR authors a warning for shared files or a shared issue key, even across different files. | Separate keys and separate files evade those two signals. | Demonstrate that precise case in the refund story. |
| [Context Preflight](https://github.com/bkuertuel/context-preflight) | [Dec 11](https://github.com/bkuertuel/context-preflight/commit/5ecca552) improved long labels | Explains blockers and changed Jira context with evidence about who changed what and when. Its README identifies Codegeist 2026. | Issue readiness does not establish that a new function signature matches a promise. | Show a reason and the next action beside the failed check. |
| [Contrail](https://github.com/mikey92/contrail) | [Oct 10](https://github.com/mikey92/contrail/commit/ed9c21a4) refined rewrite conflicts | Replays parallel work down to functions and keeps intent and test evidence with a commit. | Its Git platform changes the adoption path. A Jira agreement on an existing repository was not shown. | Link evidence to the decision. Skip a new hosting layer. |
| [Switchman](https://github.com/switchman-dev/switchman) | [Jun 18](https://github.com/switchman-dev/switchman/commit/6cd68173) repository snapshot | [Worktree review](https://dev.to/switchmandev/what-is-agentic-drift-and-why-its-the-silent-killer-of-parallel-ai-coding-sessions-5eeb) flags interface mismatches and can run at session end. | The reviewed flow did not show a person accepting a precise contract in Jira before implementation. | Show what our landing check compares. Avoid a generic confidence score. |
| [AgentSCM](https://github.com/agentscm/agentscm) | [Dec 17](https://github.com/agentscm/agentscm/commit/4148005b) release preparation | Shares useful context between agents, including failed attempts, to reduce repeated work. [Collision warnings](https://docs.agentscm.dev/collisions/) distinguish overlap from a proven break. | No equivalent Jira approval and signature check was shown in the reviewed demo guide. | Give a waiting agent an actionable explanation. |
| [Lease](https://devpost.com/software/lease) | Public submission found Dec 19. Commit date unavailable. | Shows reservation time remaining, manual recovery and a simulated collision in Jira. | A path reservation alone cannot identify a caller in another file. | Consider plan expiry and recovery after the demo is complete. |

### Chantiers hands-on check

On the [public playground](https://tradoooo.github.io/chantiers-en-collision/#playground), select one preset and wait for the result before changing presets. Compare with the [judge guide](https://github.com/Tradoooo/chantiers-en-collision/blob/main/docs/JUDGES.md) and [replay](https://tradoooo.github.io/chantiers-en-collision/#scenario).

| Built-in case | Observation | Interpretation |
|---|---|---|
| No collision | Free | The two example paths were independent. |
| Same file (D2) | Free, including a repeat with both fields showing the invoice file | The guide describes caution. The cause of the discrepancy is unknown. |
| Migrations lock (D4) | Free | The separate replay showed a wait after a reservation. The preset alone did not establish that a reservation existed. |
| Four agents | The replay reported all eleven steps complete. It showed a warning, a wait and a release. | This is a scripted scenario, separate from the playground results. |

The [architecture](https://github.com/Tradoooo/chantiers-en-collision/blob/main/docs/ARCHITECTURE.md) distinguishes predictions, declarations, observed edits and CI evidence. Its [proof log](https://github.com/Tradoooo/chantiers-en-collision/blob/main/docs/PROOFS.md) records 15 passing checks on November 14. Those are their results. The [billing fixture](https://github.com/BaptisteFaisy/billing-demo) and [protocol](https://github.com/BaptisteFaisy/open-footprint-protocol) give evaluators a small, repeatable starting point. Our equivalent should be a pair of plans that pass separately and fail together. Keep the [trial log](../airspace/docs/trial-results.md) visible, including the failed runs and small-sample qualification.

### Coverage and presentation

- Opened the [Chantiers video](https://tradoooo.github.io/chantiers-en-collision/assets/demo.mp4) and [Blast Radius video](https://youtu.be/W-1lKN9PBps). The comparisons use the project documentation and playground observations. Neither video was reviewed end to end.
- The [Contrail demo](https://contrail.mikey9220.workers.dev/) and [video](https://contrail.mikey9220.workers.dev/demo.mp4) returned 404 during this check. The AgentSCM directory listing returned 429. The [official demo guide](https://docs.agentscm.dev/scripted-demo/) was available. Switchman and AgentSCM local demos require running third-party software. Lanemate and Context Preflight were reviewed through their READMEs. No independent live install was attempted.
- [Clearance](https://github.com/MaharMuavia/clearance) makes each decision traceable. [ShipGuard Context](https://github.com/N-Tien-L/shipguard-context) names the editors a developer can use. [Kept](https://github.com/saisharandomakonda/kept) opens with who feels the impact. For our opening, show the report calling a function that no longer accepts its argument.
- The browser demo, evidence page, editor instructions, reminder and diagram already exist on separate branches. Check the combined build before describing them as released. A reminder observes a filing in one session. It cannot prove the plan still covers the edit.

### Three gaps worth discussing

1. **Let a judge break the agreement.** Smallest useful addition. Extend the browser demo using the existing landing check in a disposable sample board. Offer the wrong parameter type first. Show expected versus actual, keep the dependent report waiting, then retry with the agreed signature. Reset must restore the original conflict. No Jira writes or new permissions. Label the simulated input so nobody mistakes it for a scan. If the judge installation is blocked, fix that first.
2. **Show why a landing failed in Jira.** The [engine](../airspace/src/core/engine.ts) already tells the agent both shapes on a mismatch. The [landing item](../airspace/src/core/types.ts) carries a text explanation. To show a durable comparison in Jira, first agree with Junaid on structured fields and retention. Avoid parsing a sentence. Distinguish a missing scan from a mismatch and test with a hidden caller. Keep all output subject to Jira visibility.
3. **Warn when a plan goes out of date.** The [landing check](../airspace/src/core/engine.ts) already catches undeclared changes. Move the warning earlier with a local preview that compares the scanner diff to the latest filed plan without calling finish-plan. Show a newly changed export and offer a plan update for review. Prompt a fresh check if the plan expired. Keep source local, require an explicit refile and never accept agreements automatically. Defer until the scanner and hook owners agree on the interface.
