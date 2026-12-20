# Evidence: AI agents colliding

Supports problem statement 1. Sources read on December 17, 2026.

## Short version

- **The problem is measured.** A July 2026 study replayed real merges of AI agent pull requests. 19.8% conflicted when both came from the same agent product, and 41.7% when they came from different ones.
- **Atlassian names the problem itself.** Its Jira guide says that agents without a coordinator "start colliding".
- **We found no public incident at Atlassian.** The study is about open-source projects on GitHub and never mentions Atlassian or Jira. Do not say "Atlassian suffered this" in the pitch. Say "Atlassian warns its customers about this".

## 1. The study

[AI Agent Pull Requests on GitHub: Frequency, Structure, and Merge Conflict Rates](https://arxiv.org/html/2607.04697v2), by George Xu, Arjun Subramanian and Nithilan Karthik. Published on arXiv on July 6, 2026.

A *pull request* is a proposed code change waiting to be merged. A *merge conflict* happens when two changes cannot be combined automatically and someone must fix them by hand.

**What they did.** They took 33,596 pull requests made by five AI agents (OpenAI Codex, GitHub Copilot, Devin, Cursor and Claude Code) in 2,807 open-source repositories, from December 2024 to July 2025. They looked for pull requests open at the same time in the same repository. They then replayed the merge for a sample of 747 pairs, of which 716 could be evaluated.

**What they found.**

| Finding | Number |
|---|---|
| Repositories with agent pull requests open at the same time | 40.2% |
| Agent pull requests that overlapped in time with another one | 79.4% |
| Conflict rate, same agent product | **19.8%** (119 of 601) |
| Conflict rate, different agent products | **41.7%** (48 of 115) |
| Conflicted files that were source code | 84.4% |
| Conflicts where both sides edited the same content | 57.6% |
| Conflicts where one side deleted a file the other changed | 26.8% |
| Conflicts where both sides created the same file | 15.1% |

**What the authors recommend.** To "develop programmatic orchestration mechanisms, define formalized live workspace communication protocols". That is a close description of what Airspace does.

**Limits to respect when quoting it.**

- Only 0.5% of overlapping pairs involved two different products, and that sample is small (115). Same-product collisions are the common case today.
- Ten repositories account for 91.4% of all overlapping pairs.
- It covers open-source projects only, not companies using Jira.
- It did not measure lost time or money. We must not claim a cost figure from it.
- It counts only text conflicts, so the authors call the rates "conservative lower bounds". Two changes can merge cleanly and still break each other.

## 1b. The study behind our focus

[Passes Alone, Fails Together](https://arxiv.org/abs/2609.25396), by Haocheng Xia, Eugene Wu and Yongjoo Park. September 2026.

It studies the case git cannot see: two changes that each pass alone, merge cleanly, and fail together, because "one agent changes an interface or rule that another agent still relies on".

| Finding | Number |
|---|---|
| Runs that broke after a clean merge, on tasks built around 12 real Django helpers | **105 of 108 (97%)** |
| Of 108 runs, fixed when the agent got a short message about the other change | **89 (82%)** |
| Runs that broke among pairs of real, already reviewed Django pull requests | **1 of 834** |

**Why it supports Airspace.** The fix was a message of about 130 tokens saying what the other side changed. That is what our brief is. The authors tested messages about *finished* changes and list messages sent *during* work as an open problem. Airspace works during the work.

**Limits to respect.**

- The 97% comes from tasks built to fail this way. The authors say it does not show how often this happens in practice.
- One side of each pair was a scripted change, not an agent's work.
- The 1 in 834 result is for code that people had already reviewed. The authors suggest review may already have fixed such clashes. Do not hide this number if asked.

## 2. What Atlassian says

From its guide, [Multi-agent orchestration in Jira](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira):

> "Run several at once and coordination becomes the problem. Something has to decide who does what, in what order, and what happens when two of them touch the same code."

> "Add agents without that coordinator, and they start colliding. Two agents fix the same bug, or one builds on work that another is about to change."

**Atlassian's current answer** is manual: "Dependency links show what can run now, and clear ownership on each work item means two agents don't quietly edit the same thing."

**The gap.** Those links exist only if a person already knows that two tasks overlap. Ownership says who holds a *work item*, not which *files or APIs* they will change. Two separate work items with two separate owners can still touch the same file. In the parts of the guide we read, nothing detects that.

The direction makes this more pressing. On September 10, 2026, Atlassian announced [agent loops](https://www.atlassian.com/blog/jira/governed-agent-loops), in which "agents execute in parallel". The post does not discuss overlaps.

## 3. What went wrong for real developers

These are first-person accounts, not measured studies.

**Helge Sverre, running several agents on one project** ([article](https://dev.to/helgesverre/agentic-drift-its-hard-to-be-multiple-developers-at-once-4872)):

- Two agents each built the same feature under different names, and a third wrote its own version.
- One pull request removed a cache that another pull request depended on.
- Of 4 open pull requests, two had merge conflicts.
- His rough estimate is that two parallel agents need about 1.5 times the integration work, and eight need closer to 5 times.

**JindoAi, four agents on one codebase** ([article, October 8, 2026](https://hackernoon.com/four-ai-coding-agents-one-codebase-and-a-coordination-problem)). The author sells a coordination product, so treat it with care:

- One agent changed an API while another built against the old version.
- A decision reached only one agent. Three others "kept building against the old strategy for two more days".
- An agent working from an outdated ticket corrupted "a few thousand rows" of data.
- Their coordination tool improved consistency, but the number of passing tasks stayed at 6 of 10. Coordination prevents clashes; it does not make agents write better code. We should not claim that it does.

## 4. Why solve it, and why in Jira

| Existing approach | What it misses |
|---|---|
| Separate working copies for each agent (worktrees) | Agents stop overwriting each other, but the conflict still appears at merge |
| Git merge conflicts | Found only after both agents have finished and been paid for |
| Jira links and owners | Depend on a person spotting the overlap first |
| File overlap tools, such as [Chantiers en collision](https://github.com/Tradoooo/chantiers-en-collision) | A break between two different files |
| **Airspace** | Compares what each plan changes and relies on, **before** work starts |

Jira suits this because work is assigned there before any code exists, and it can hold work from people and from any vendor's agent.

## 5. Expected impact

**Supported by the evidence:**

- Overlaps become visible before work starts, not at merge.
- Teams can run more agents with less fear of wasted work.
- Agents from different vendors, where the measured conflict rate is highest, share one view.

**Not proven yet, so we must show it ourselves:** how many conflicts Airspace prevents. The test is simple: give two agents overlapping tasks, run once without Airspace and once with it, and record both merge results in the demo.

**What it will not fix:** agents that declare the wrong files, agents that ignore the tool, and poor-quality code.

## Lines you can use in the pitch

- "In a 2026 study of 2,807 repositories, one in five replayed merges between overlapping pull requests from the same AI agent conflicted. Between different agents, it was about two in five."
- "Atlassian's own guide says agents without a coordinator start colliding. Today that coordinator is a person drawing links by hand."
- "Git tells you when two agents edit the same line. Airspace tells you when one breaks what the other is building on."

The full list of allowed claims is in [video and submission](../airspace/docs/06-video-and-submission.md).
