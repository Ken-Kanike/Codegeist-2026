# Frontend guide (Dhruv)

You own `src/frontend/`. The starter screens already load real data and the buttons work. Your job is to make them clear enough that a judge understands the product without help.

## Rules

- Only [Forge UI Kit](https://developer.atlassian.com/platform/forge/ui-kit/components/) from `@forge/react`. No HTML tags, CSS files or chart libraries.
- Screens decide nothing. The verdict comes from the backend. Show it exactly as received.
- Always use `call()` from `shared.ts`. It turns a backend refusal into a readable error.
- Handle four states everywhere: loading, empty, error, and lots of data.
- Use the words in the table in `AGENTS.md`.

## Data you can use

| Call | Send | Get |
|---|---|---|
| `listRepos` | nothing | `string[]` |
| `getBoard` | `{ repo }` | `BoardView` |
| `getPlan` | `{ repo, workItem }` | `PlanView`, or an error when there is no plan |
| `decideAgreement` | `{ repo, id, accept }` | The agreement. Then call `getBoard` again |
| `loadSample` | nothing | `BoardView` for `sample/payments` |

Types are in `src/frontend/shared.ts` and `src/core/types.ts`. Need a field that is missing? Ask Junaid. Do not work it out on the screen.

`getBoard` gives each plan a verdict but not the reasons. For reasons, call `getPlan` for that work item.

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
6. **Connect your agent tab.** Three steps with `CodeBlock` snippets for Claude Code, Codex and Cursor. Junaid gives you the final text once the live test passes.
7. **Refresh.** A Refresh button, plus automatic reload every 15 seconds while the page is open. Stop on unmount, and skip a reload while a button is working.

## Screen 2: the work item panel (`panel.tsx`)

Small space, so: verdict first, then one sentence on what to do (`nextStep`), then at most three findings with "and 2 more". If an agreement is waiting, say so and tell the person to open the Airspace page.

With no plan: "No plan yet. An AI agent files one when it starts this work."

## Logo

- One simple mark that is readable at 24 pixels, light and dark. Idea: two paths that meet and continue side by side.
- Do not use Atlassian, Jira or Rovo logos, or a lookalike.
- Save the source and a square PNG in `media/`. Ask Junaid to connect it in the manifest.

## Done means

- `npm run verify` passes.
- Checked on your own site with sample data: light and dark mode, a wide and a narrow window.
- Checked with the keyboard only: every button can be reached and pressed.
- One task per pull request, with a screenshot.
