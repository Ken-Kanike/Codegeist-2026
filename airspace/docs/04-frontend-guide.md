# Frontend guide

The screens must be clear enough that a judge understands the product without help.

## Rules

- Only [Forge UI Kit](https://developer.atlassian.com/platform/forge/ui-kit/components/) from `@forge/react`. No HTML tags, CSS files or chart libraries.
- Screens decide nothing. The verdict comes from the backend. Show it exactly as received.
- Always use `call()` from `shared.ts`. It turns a backend refusal into a readable error.
- Handle four states everywhere: loading, empty, error, and lots of data.
- Use the same words everywhere: plan, contract, verdict, brief, agreement, landing check.

## Data you can use

| Call | Send | Get |
|---|---|---|
| `listRepos` | nothing | `string[]` |
| `getBoard` | `{ repo }` | `BoardView` |
| `getPlan` | `{ repo, workItem }` | `PlanView`, or an error when there is no plan. `status` is `active` or `landed` |
| `decideAgreement` | `{ repo, id, accept }` | The agreement, without who decided it. Then call `getBoard` again |
| `withdrawPlan` | `{ repo, workItem }` | `{ withdrawn }`. Needs edit permission on the work item. Then load the plans again |
| `loadSample` | nothing | `BoardView` for `sample/payments` |

Types are in `src/frontend/shared.ts` and `src/core/types.ts`. Need a field that is missing? Add it to the backend. Do not work it out on the screen.

`getBoard` gives each plan a verdict but not the reasons. For reasons, call `getPlan` for that work item.

`getBoard` also gives `landingOrder`: `steps` (work item, step number, what it waits for), `circular` (work that waits in a circle) and `undecided` (work that waits for Accept or Reject). The page shows it only when the order matters. `timeline` lists what happened, oldest first. The page shows it newest first. An event of a landing refused because of a broken promise has `shapes`: `agreed` and `actual`. `getPlan` gives `landAfter`, the work items that must land first.

## Rovo buttons

`AskRovo` opens Rovo chat with a question. It shows nothing on a site without Rovo. Used for **Ask Rovo why** (each plan on hold), **Help me decide** (agreement card) and **Give me a summary** (top of the page).

In an `Inline`, never put two `Text` side by side: the second one is drawn lower. Use one `Text`, or wrap one in a `Box`.

## Colours

| Verdict | Lozenge | Always show the word too |
|---|---|---|
| clear | `success` | "Clear" |
| caution | `moved` | "Caution" |
| hold | `removed` | "Hold" |
| landed | `default` | "Landed" |

Never rely on colour alone.

## Screen 1: the Airspace page (`page.tsx`)

```
Airspace                                            [ repository v ]
[ Work in progress ]  [ Connect your agent ]

  3 in progress     1 on hold     1 agreement needed

  +- Agreement needed ----------------------------------------------+
  |  PAY-12 wants to change calculateRefund. PAY-14 relies on it.   |
  |  Before   calculateRefund(order: Order, amount: number): number |
  |  After    calculateRefund(order: Order, options: ...): number   |
  |  If you accept, both continue and build against the new shape.  |
  |  [ Accept ]  [ Reject ]                                         |
  +-----------------------------------------------------------------+

  Work item                 Verdict   Changes          Relies on
  PAY-12 Partial refunds    HOLD      calculateRefund
     why: PAY-14 relies on this today...
  PAY-14 Refund report      CAUTION                    calculateRefund
```

### Tasks

1. **Summary row.** Three counts: in progress, on hold, agreements needed. Leave landed plans out of "in progress".
2. **Agreement card.** Show who changes it, who relies on it, before, after, the note, and what accepting does. "Before" is on the changing plan: find the plan in `board.plans` whose `changes` has the same contract.
3. **Readable names.** Show `calculateRefund` in bold with `src/refunds/calc.ts` smaller beneath, not `code:src/refunds/calc.ts#calculateRefund`. Put the helper in `shared.ts`. It must also handle `api:`, `table:` and `event:`.
4. **Reasons in the table.** Under any plan on hold or caution, show the brief of its worst finding. Link the work item key to `/browse/KEY`, except for `SAMPLE-` keys. Sort hold first, then caution, clear, landed.
5. **Empty, sample and error states.** Empty screen: one sentence on what Airspace does, the **Load sample data** button, and a link to the second tab. Mark sample data clearly with "Sample data". After accepting an agreement, show a short success message.
6. **Connect your agent tab.** Four steps with `CodeBlock` snippets for Claude Code, Codex and Cursor. The text is in [Text for the "Connect your agent" tab](#text-for-the-connect-your-agent-tab).
7. **Refresh.** A Refresh button, plus automatic reload every 15 seconds while the page is open. Stop on unmount, and skip a reload while a button is working.

### Text for the "Connect your agent" tab

Use this text as it is. Put each snippet in its own `CodeBlock`.

**Step 1. Switch the tools on (once, by a site admin)**

In Atlassian Administration, open Apps > Sites > your site > Connected apps > airspace. Under Details > Tools, choose Enable tools.

**Step 2. Connect your coding agent**

Claude Code. Run this, then type `/mcp` in Claude Code, choose airspace and sign in:

```
claude mcp add --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Codex. Run this, then sign in when the browser opens:

```
codex mcp add airspace --url https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Cursor (we have not tested this one). Add this to `.cursor/mcp.json`:

```
{ "mcpServers": { "airspace": { "url": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" } } }
```

**Step 3. Tell your agent when to use it**

Add this to `CLAUDE.md` or `AGENTS.md` in your repository:

```
Before you edit code for a Jira work item, file a plan with the Airspace file-plan tool: the files, the functions, APIs or tables you will change, and the ones you rely on. On hold, do not touch that code. Use propose-agreement and ask a person to accept it in Jira. Before merging, call finish-plan.
```

**Step 4. Install the scanner**

It reads your code on your own machine, so Airspace can compare the finished code with the plan. It needs Node.js 22.18 or later:

```
npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
```

The code of Airspace, help and the pull request check are on GitHub.

State on December 17: the Claude Code command works on a live site, and one run with the step 3 text filed a plan without being told. On December 18 Codex connected and read plans. Cursor is not tested, so the tab says so.

## Screen 2: the work item panel (`panel.tsx`)

Small space, so: verdict first, then one sentence on what to do (`nextStep`), then at most three findings with "and 2 more". If an agreement is waiting, say so and tell the person to open the Airspace page. **Withdraw plan** asks once more before it removes a plan.

With no plan: "No plan yet. An AI agent files one when it starts this work."

## Logo

- One simple mark that is readable at 24 pixels, light and dark. Idea: two paths that meet and continue side by side.
- Do not use Atlassian, Jira or Rovo logos, or a lookalike.
- Save the source and a square PNG in `media/`. The icon in `static/icons/` is the one the manifest uses.

## Done means

- `npm run verify` passes.
- Checked on your own site with sample data: light and dark mode, a wide and a narrow window.
- Checked with the keyboard only: every button can be reached and pressed.
- One task per pull request, with a screenshot.
