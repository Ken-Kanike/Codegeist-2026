# Product spec

## One sentence

Stops AI agents that work at the same time from breaking each other's work. Agents say what they will change and depend on before they start, and Airspace warns them, gets them to agree, and checks the result.

## The problem

Teams run several AI agents at once. Each sees only its own task, and none attends the stand-up. So they collide: they build the same thing twice, change the same function or table, or change something another agent depends on.

The last kind is the most harmful. The agents touch different files, so nothing warns anyone, git included. Both finish, and the combined result is broken.

Evidence: in the study [Passes Alone, Fails Together](https://arxiv.org/abs/2609.25396), 105 of 108 runs broke after a clean merge when an agent used a function that was being changed elsewhere. These tasks were built to test exactly this. Atlassian's own [guide](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira) warns that agents without a coordinator start colliding.

## Who it is for

| Person | Wants |
|---|---|
| Developer running several agents | Their own agents not to break each other |
| Tech lead | To see clashes early and decide once, quickly |
| The AI agent | A clear answer and an exact shape to build against |

Buyer: engineering or platform managers on Jira Cloud.

## The story we demo

1. Codex takes **PAY-14, refund report**. It files a plan: "I rely on `calculateRefund`". Verdict: **clear**.
2. Claude Code takes **PAY-12, partial refunds**. Its plan changes `calculateRefund`. Verdict: **hold**. "PAY-14 relies on this today."
3. Claude proposes the new signature. A card marked "Agreement needed" appears in Jira.
4. A person presses **Accept**. Both verdicts become **clear**, and each agent gets the agreed signature.
5. Both finish. The landing check confirms PAY-12 delivered exactly what was agreed. PAY-14 lands after it.
6. The merge is clean and the tests pass. The same two tasks without Airspace: clean merge, failing tests.

Any MCP client can play either part. Our own full runs used Claude Code on both sides.

## Core features (must ship)

| # | Feature | State |
|---|---|---|
| 1 | File a plan: files, contracts changed, contracts relied on | Built, tested |
| 2 | Verdict with a brief for each finding | Built, tested |
| 3 | Right of way: the earlier plan never waits, so two plans cannot block each other forever | Built, tested |
| 4 | Agreements: propose, accept, reject, and detect a plan that departs from one | Built, tested |
| 5 | Landing check: kept, broken, missing, undeclared, waiting | Built, tested |
| 6 | Scanner that names contracts from real TypeScript, JavaScript and Python | Built, tested |
| 7 | Five MCP tools for any AI client | Built. Used live from Claude Code, and reading also from Codex |
| 8 | Rovo agent that explains conflicts, and a skill that teaches the workflow | Built. The agent explained a hold on a live site |
| 9 | Jira page with verdicts, agreements, landing order and sample data | Built, tested |
| 10 | Panel on each work item, with a way to withdraw a stuck plan | Built, tested |
| 11 | Changes that keep old calls working get a caution, not a hold | Built, tested |
| 12 | Safe landing order for all plans, and circular waits | Built, tested |
| 13 | Merge rehearsal in a throwaway copy | Built, tested |

## Extra features

1. **"Connect your agent" tab** on the Jira page, with setup text for Claude Code, Codex and Cursor. Built. Cursor is not tested, and the tab says so.
2. **Real agent trial**: the same tasks with and without Airspace, several runs each, results published in full. [Done with Claude Code](trial-results.md). Not done with Codex.
3. **CI check**: a GitHub Action that runs the scanner on a pull request and shows which code still relies on what changed. Built.
4. **Python in the scanner.** Built.

## Not building

Agents that edit the same Jira work item or Confluence page, Marketplace listing, code hosting, automatic merging, AI-made verdicts, Teamwork Graph, workflow blocking, Confluence.
Reasons: each costs time or adds setup for judges without making the demo stronger.

## What success looks like

- A judge understands the problem in 30 seconds and sees a hold resolved in under 2 minutes, without any AI tool.
- A judge with Claude Code or Codex can repeat it through MCP.
- Every claim can be reproduced with `npm run proof` or the published trial.
