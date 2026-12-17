# Three problem statements

> **Decided on December 17: option 1, with a sharper focus on broken contracts.** The claim below that nobody else had built it was wrong. Read [rivals and angle](06-rivals-and-angle.md) and the [product spec](../airspace/docs/01-product-spec.md) for what we are building. This page is kept as a record.

Working names are placeholders and have not been checked for trademarks. Scores and business numbers marked "estimate" are judgment, not data.

## Comparison

| Out of 10 (estimates) | 1. Agent collisions | 2. Approval precedent | 3. Customer promises |
|---|---|---|---|
| Evidence the problem is real | 9 | 5 | 9 |
| Nobody else has built it | 8 | 8 | 4 |
| Fit with Atlassian's direction | 10 | 6 | 7 |
| Can be built in 2 to 3 days | 7 | 6 | 8 |
| Strength of the demo | 9 | 6 | 7 |
| **Total out of 50** | **43** | **31** | **35** |

**Recommendation: build number 1.** Number 3 outscores number 2 on paper, but its rival is already well developed, so novelty would hurt us with the judges. If number 1 is rejected, choose 2 for originality or 3 for proven demand.

---

## 1. Airspace: stop AI agents from colliding

**Category:** Software Teams. **Bonus:** Best app with Atlassian MCP.

**In one line:** Air traffic control for AI agents. Before an agent starts a Jira work item, it files a plan of what it will change, and Airspace tells it whether the path is clear.

### The problem

Teams now run several AI coding agents at once. Each agent sees only its own task. Two agents can edit the same file, or change the same API in incompatible ways, and nobody finds out until the work is finished and has to be merged. The team then throws away or repairs work it already paid for.

Jira knows who is assigned to what. It does not know what each agent is about to touch.

### Evidence

- A July 2026 study, [AI Agent Pull Requests on GitHub](https://arxiv.org/abs/2607.04697), found that 40.2% of the repositories it studied had agent pull requests open at the same time.
- The authors replayed merges for a sample of such pairs (716 could be evaluated). **41.7% conflicted when the two agents were different products, and 19.8% when they were the same product.** 84.4% of the conflicted files were source code.
- Atlassian's own [multi-agent guide](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira) names this failure: "Add agents without that coordinator, and they start colliding. Two agents fix the same bug, or one builds on work that another is about to change." Its answer is dependency links and clear ownership, which people must maintain by hand.
- Atlassian's [agent loops announcement](https://www.atlassian.com/blog/jira/governed-agent-loops) says agents will "execute in parallel". It does not discuss overlaps between them.

Full detail is in [the evidence file](05-evidence-agent-collisions.md).

**Be honest about one number.** In the study, only 0.5% of simultaneous pairs involved two different agent products. Same-product collisions are the common case today. Pitch both, and never present 41.7% as the general rate.

### What we build

1. **File a plan.** The agent calls our MCP tool with the work item, the files or folders it expects to change, and any shared contracts, such as an API or a database table.
2. **Get an answer.** Airspace compares the plan with all active plans:
   - **Clear**: no overlap.
   - **Caution**: same area, different files. Proceed, with a note about who else is there.
   - **Hold**: same files, or the same contract is being changed. The answer names the other work item, its owner, and what to wait for.
3. **See it live.** A page in Jira shows all active work, who holds what, and where the conflicts are. Each work item has a panel with its own status.
4. **Resolve it.** A Rovo agent explains a conflict in plain words and proposes an order. A person accepts, and Airspace links the work items as "blocks / is blocked by".
5. **Release.** When work finishes or a plan expires, waiting work becomes clear.

People count too. A developer can file a plan from the work item panel, so agents also avoid human work.

### How we build it

| Part | Technology |
|---|---|
| Tools for Claude Code, Cursor and Rovo | `rovo:mcp` with about 5 actions: `file-plan`, `check-overlap`, `list-active-work`, `release-plan`, `explain-hold` |
| Conflict explanation and ordering | `rovo:agent` using the same actions |
| Live page and work item panel | `jira:projectPage` and `jira:issuePanel` with Forge UI Kit |
| Plans and expiry times | Forge storage, plus a scheduled cleanup |
| Block the move to In Progress while on hold | `jira:workflowValidator` |
| Teach outside agents when to call us | An open-source `SKILL.md` file, which the bonus description mentions |

The clear, caution or hold decision is made by **plain rules, not AI**. The same input always gives the same answer, it can be tested, and it costs nothing to run. AI only explains.

### Demo (the strongest part)

Two terminals run side by side. The first agent takes a work item, "Add partial refunds", and files its plan. The second agent takes "Change refund limits" and is told: **Hold. `payments/refund.ts` is being changed by PAY-12.** The Jira page shows the conflict. The Rovo agent proposes an order and a person accepts it. The first agent finishes, the second is cleared, and both changes merge without conflict.

### Risks

| Risk | Answer |
|---|---|
| An agent ignores the tool | The workflow rule blocks the status change. `SKILL.md` tells the agent to call first. State openly that outside agents are guided, not forced |
| An agent declares the wrong files | Let it update its plan. Stretch goal: a GitHub Action reports the files that really changed |
| Two agents file at the same instant | Make the check and the save a single atomic step. Test this early |
| The workflow rule may not be able to read our data | The documentation does not confirm it. Test on day one; drop the rule if it fails |
| Judges do not use Claude Code | Everything also works from Rovo Chat and the Jira panel, with a button that loads labelled sample data |

### Market and business

- **Buyer:** engineering managers and platform teams on Jira Cloud who run more than one agent. **User:** developers and their agents.
- **Why Atlassian cares:** it sells agents in Jira. Collisions make customers run fewer of them. Jira is also the one place that sees agents from every vendor, which a single coding tool cannot.
- **Pricing (estimate):** free up to 10 users, then about $1.50 per user each month.
- **Size (estimate):** 300 customers with 50 users each gives 300 × 50 × $1.50 × 12 = **$270,000 a year**. That is about 0.1% of Atlassian's customer base.
- **Reaching users:** the free `SKILL.md` file spreads among developers, who then ask an admin to install the app. Later, list on the Marketplace.
- **Main threat:** Atlassian could build this itself. For a team that wants to work there, that is a good outcome.

### Measuring impact

Count holds issued, conflicts avoided before work began, and waiting time. In the demo, run the same two tasks with and without Airspace and show the real merge result. Do not invent a "hours saved" figure.

---

## 2. Prior: show approvers how similar requests were decided

**Category:** Business Teams. **Bonus:** Best Agents or MCP.

**In one line:** When a manager must approve a request, show the closest past requests, what was decided, and why.

### The problem

Finance, HR, legal and IT teams approve requests in Jira Service Management: purchases, access, exceptions, contracts. The approver usually sees one request in isolation. Similar requests then get different answers, approvers ask around for history, and some approve without really checking.

### Evidence

This is the weakest case of the three. We found related complaints, not a direct request for this feature:

- Approval history is hard to reach. A community answer says that when a request returns to "Waiting for approval", [the approval field resets and earlier decisions are not kept in it](https://community.atlassian.com/forums/Jira-Service-Management/Workaround-for-Approval/qaa-p/3113356).
- Another community article says earlier decisions are [easy to lose track of, and exporting them needs the API](https://community.atlassian.com/forums/App-Central-articles/JSM-Approval-Workflows-The-Complete-Guide-2026/ba-p/3269187).
- Existing apps such as [Approval Inbox](https://marketplace.atlassian.com/apps/1470790595/approval-inbox-for-jira) list and report approvals. None that we found compares a request with similar past ones.

### What we build

A panel on the request shows the five closest past decisions, for example "6 of 7 similar requests were approved; the one declined had no quote attached". It also shows what is missing and what differs this time. A Rovo agent answers follow-up questions and drafts the reason for the decision. An MCP tool lets other agents check precedent before they raise a request. The person always decides.

### How we build it

A work item panel and a queue page in Jira Service Management, the approvals API for history, rules for similarity (request type, amount, department, key words), and a Rovo agent for explanation.

### Risks

- **Privacy:** HR and legal requests are sensitive. An approver must see only past requests they already have permission to open.
- **Past bias:** showing history can repeat unfair decisions. Show differences and reasons, not only a percentage.
- **Judging:** a judge's empty site has no history, and approvals take several configuration steps. This is the hardest of the three to test.

### Market and business

The buyer is the head of a shared service team such as finance operations or HR. Pricing could be per service agent, about $3 a month (estimate). With 200 customers of 20 agents each: 200 × 20 × $3 × 12 = **$144,000 a year** (estimate). The selling point is consistency and an audit trail.

---

## 3. OnRecord: protect promises made to customers

**Category:** Business Teams. **Bonus:** Best Agents or MCP.

**In one line:** When engineering moves a date, show which customers were promised that date, before the change is made.

### The problem

A support agent tells a customer "the fix ships on Friday". The promise sits in a comment. Engineering later moves the work to next month without knowing. The customer finds out first.

### Evidence

- A 2024 community thread asks how to [manage client commitments in Jira](https://community.atlassian.com/t5/Advanced-planning-questions/Managing-client-commitments-using-Jira/qaq-p/2802672): tracking what contracts promise, by what date, and which product gaps that creates.
- Several threads ask how to tell customers when linked engineering work changes, such as [this one on released fixes](https://community.atlassian.com/forums/Jira-Service-Management/How-do-you-notify-customers-when-fixes-are-released-or-deployed/qaq-p/2179451) and [this one on automatic messages](https://community.atlassian.com/forums/Jira-Service-Management/How-to-get-automatic-message-to-customer-when-linked-work-will/qaq-p/3030591).
- Jira Service Management has a built-in rule that comments when a linked work item changes. It does not know that a date was promised.

### The competitor

[Kept](https://github.com/saisharandomakonda/kept) is a Codegeist 2026 entry that does this. It tracks promises, re-checks linked work when dates, sprints or releases change, and has a Rovo agent that drafts updates. Its README reports 134 tests.

We would need to be clearly different:

| Kept | OnRecord |
|---|---|
| Warns support after engineering changes something | Warns engineers and AI agents **before** they change it |
| One engineering work item per promise | Many work items per promise |
| No MCP module listed in its README | MCP tool: "who was promised this work item, and when?" |

### What we build

Find likely promises in customer-facing comments and let a person confirm them. Link each to engineering work. Show a warning on the engineering work item, such as "3 customers were promised this by December 20". Draft the customer message when a promise is at risk. A person always sends it.

### Market and business

The buyer is the head of support or customer success at a software company using both Jira and Jira Service Management. Pricing could be about $4 per service agent each month (estimate). With 250 customers of 15 agents each: 250 × 15 × $4 × 12 = **$180,000 a year** (estimate). The selling point is fewer broken promises and better renewals.

---

## What I need from you

Choose 1, 2 or 3. After that we do the setup guide, create the project folder, and write the build plan.
