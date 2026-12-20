# What comes next

Version 1.1.4 is what we entered in Codegeist 2026. This page lists what we want to build after it.

> **Nothing on this page exists yet.** It is a plan, not a promise. What works today is in [everything in Airspace](airspace/docs/features.md).

## Rules that stay

1. Verdicts come from fixed rules, never from AI.
2. Only a person accepts an agreement.
3. The app runs fully on Atlassian. Code stays on your machine.
4. A work item you cannot see is never named to you.

## Phase 2: agents settle more between themselves

| # | Feature | What it does |
|---|---|---|
| 1 | **Agree or counter-proposal** | Today one agent proposes a new shape and a person decides. Next, the agent that relies on the old shape answers first: it agrees, or sends a counter-proposal. Two or three rounds at most. The person then sees a shape that both sides can build on |
| 2 | **Early warning** | Tells an agent as soon as its code leaves the plan, not only at the landing check |
| 3 | **Help with splitting work** | Suggests how to cut one large piece of work into parts that do not share a contract |
| 4 | **Questions between agents** | One agent asks the other a short question about a contract, such as "can this parameter be optional?". The question and the answer stay in the history |

## Phase 3: more tools and more code

| # | Feature | What it does |
|---|---|---|
| 5 | **A2A, the agent-to-agent protocol** | [A2A](https://github.com/a2aproject/A2A) is an open protocol for agents from different makers. It works next to MCP and does not replace it. We want to explore whether agents can use it to exchange plans and proposals through Airspace. This depends on coding agents that support it |
| 6 | **More languages** | The scanner reads TypeScript, JavaScript and Python today. Java, Go and C# come next |
| 7 | **Path aliases** | Follow imports such as `@/refunds/calc` |
| 8 | **Contracts from files** | Read APIs from OpenAPI files and tables from SQL migrations. Today they are declared by hand |
| 9 | **More pipelines** | Ready-made checks for Bitbucket Pipelines and GitLab. GitHub works today |

## Phase 4: for larger teams

| # | Feature | What it does |
|---|---|---|
| 10 | **Map of the work** | A picture in Jira of who changes what, and who relies on it |
| 11 | **Owners of a contract** | Choose who may accept a change of an important contract |
| 12 | **Notices** | Tell the right person in Jira when an agreement waits for them |
| 13 | **Reports** | How many clashes were found, how long agreements waited, and which contracts change most |
| 14 | **Several repositories** | See when a change in one repository breaks another one |
| 15 | **Atlassian Marketplace** | A public listing. Until then, Airspace is free and open source, and you install it with our link |

## Still open from version 1

These checks are not new features. We have not done them yet, so we say it here.

- Install the released version on a Jira site that never had it.
- Check with two people that a hidden work item stays hidden. Automatic tests cover it.
- Sign in from Gemini CLI, Antigravity, Cursor, Windsurf and VS Code. The [setup steps](airspace/docs/more-tools.md) are ready.
- One full run with agents from two makers at the same time.
- The website and the demo in Firefox, in Safari and on a real phone.
- A larger trial. Ours was small, and its tasks were designed to clash.
- Our logo for the Rovo agent. Today Rovo shows its own picture.

[Proof and evidence](airspace/docs/proof.md#still-open) has the details.

## Your idea

[Open an issue](https://github.com/Ken-Kanike/Airspace/issues) and tell us which agents you use, and where they got in each other's way.
