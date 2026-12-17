# Atlassian primer

For someone who has never used Atlassian. Items marked † are general background that was not re-checked during this research.

## The company

Atlassian makes software that teams use to plan, track and document work. It was founded in Sydney in 2002 by Mike Cannon-Brookes and Scott Farquhar.† It has more than 300,000 customers.†

Latest quarter (Q1 of fiscal year 2027, reported November 5, 2026), from [press coverage of the results](https://newshub.medianet.com.au/2026/11/atlassian-announces-first-quarter-fiscal-year-2027-results/180552/) and [secondary analysis](https://fourweekmba.com/ai-atlassian-raised-its-outlook-then-fell-18-in-after-hours/):

- Revenue was $1,772M, up 24% on the year. Cloud revenue was $1,302M, up 31%.
- Rovo, its AI product, is in use at 87% of enterprise cloud customers.
- Its MCP server handles 15 million tool calls a day.
- Agentic automation is up 9x on the year.

**What this means for us:** Atlassian's growth story is AI agents working inside Jira. An app that makes those agents safer to use supports that story directly.

## The products

| Product | What it is | Who uses it |
|---|---|---|
| **Jira** | Tracks work. Each task is a card that moves across a board, for example To Do, In Progress, Done | Software teams, and increasingly every team |
| **Confluence** | A shared wiki for specs, notes and policies | Everyone |
| **Jira Service Management (JSM)** | A help desk. Customers or employees send requests; staff answer and approve them | IT, support, HR, finance |
| **Bitbucket** | Stores code, like GitHub | Developers |
| **Rovo** | The AI layer: search, chat and agents across all the products | Everyone |
| **Rovo Dev** | The AI coding agent | Developers |
| **Teamwork Graph** | The data layer that connects people, work, documents and goals. Rovo reads from it | Mostly used by apps and AI |
| **Marketplace** | The store for third-party apps | Admins |

## Vocabulary

- **Site**: one company's Atlassian instance, such as `yourname.atlassian.net`.
- **Space**: a container for related work. Older documents call a Jira space a "project".
- **Work item**: one task, bug or story. Older documents and the APIs call it an "issue".
- **Workflow / transition**: the allowed statuses, and the act of moving between two of them.
- **Sprint**: a fixed period, usually two weeks, in which a team finishes a planned set of work.
- **Acceptance criteria**: the list of conditions that make a work item done.

## The technology we build with

**Forge** is Atlassian's platform for apps. You write JavaScript or TypeScript, describe the app in a file called `manifest.yml`, and Atlassian hosts it. Each feature is declared as a "module".

| Module | What it gives you | Status found |
|---|---|---|
| `jira:issuePanel`, `jira:projectPage` | Our own screens inside Jira | Not checked in this research |
| `rovo:agent` | An agent people can talk to in Rovo Chat | Not checked in this research |
| `action` | A function that an agent may call | Not checked in this research |
| [`rovo:mcp`](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) | Exposes our actions to outside AI tools such as Claude Code and Cursor | Preview, fully supported |
| [`rovo:agentConnector`](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent-connector/) | Connects an agent we host ourselves to Jira. Needs our own server | No preview label on the page |
| [`jira:workflowValidator`](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-workflow-validator/) | Blocks a status change until a rule passes | Preview |
| [Teamwork Graph API](https://developer.atlassian.com/platform/forge/call-the-teamwork-graph-api/) | Queries connections between people and work | Preview; new apps must use curated or saved queries |

**MCP** (Model Context Protocol) is a common standard that lets any AI tool call outside functions. It matters because developers use many different AI tools, and one MCP server reaches all of them.

## Where AI agents fit in Jira today

- Agents in Jira became generally available on Standard, Premium and Enterprise plans in May 2026, according to [Atlassian's community post](https://community.atlassian.com/forums/Jira-articles/Introducing-Agents-in-Jira/ba-p/3194583). You can assign a work item to an agent as you would to a person.
- On September 10, 2026, the CTO for AI and Teamwork announced ["governed agent loops"](https://www.atlassian.com/blog/jira/governed-agent-loops), which automate the path from backlog to pull request. The post describes the model as: "developers define intent and guardrails → agents execute in parallel → developers and PMs review". Agent loops are still in private early access.
