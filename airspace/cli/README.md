# Airspace scanner

Reads your code on your own machine and names what other code depends on. It sends nothing anywhere.
Reads TypeScript, JavaScript and Python. Needs Node.js 22.18 or later and git.

## Optional Claude Code plan reminder

The reminder is off by default. It warns before Claude Code uses Edit, Write, MultiEdit or NotebookEdit without an observed Airspace filing. It never grants permission, blocks an edit or files a plan.

1. Use a trusted checkout. Connect the MCP server under the name `airspace`.
2. Copy the hook entries from `skills/avoid-broken-contracts/reminder.example.json` in the app directory into the target project's `.claude/settings.local.json`. Merge with existing hook arrays. Keep other entries intact.
3. Replace all three example paths with the absolute path to `cli/plan-reminder.mjs` from the checkout. On Windows use forward slashes, for example `D:/Projects/Airspace/cli/plan-reminder.mjs`. Keep the escaped quotes around the path.
4. Restart Claude Code and inspect `/hooks`. Try a scratch edit before filing, then file a plan for the work item. The next edit in that session should have no missing-plan warning. A hold still means wait for agreement.

To pause, set `$env:AIRSPACE_REMINDER = '0'` in PowerShell before starting Claude Code. Remove the variable to resume. To uninstall, remove just these three hook entries and restart.

The hook remembers the latest successful filing per session, agent and working directory. A matching successful landing, session end or eight hours clears the reminder state. It stores only hashed identifiers under `~/.cache/airspace/reminders`. An interrupted session can leave a marker behind. Removing the cache restores warnings.

This local check cannot see withdrawals in Jira, filings from other sessions or edits through shell commands. It does not check whether the plan covers a particular file. Use `check-plan` for the current verdict.

## Scanner installation

```
npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
```

| Command | Use |
|---|---|
| `airspace map <file...>` | Before planning: what these files export and rely on |
| `airspace diff --base main` | Before finishing: what this branch really changed |
| `airspace check --base main` | For a pull request: which code still relies on what changed |
| `airspace rehearse --base main --branches a,b --test "npm test"` | Before merging: really merge the branches in a throwaway copy, and report what breaks only in the combination |

`check` fails when a file imports a name that is gone. `rehearse` fails on a conflict, on a type error or broken import
that no branch has on its own, or when the tests fail on the merged code. Neither touches your branches.

`rehearse --test` runs the command you give it on the code of those branches. Use it only with code you trust.

## Pull request check on GitHub

```yaml
name: Airspace
on: pull_request
permissions:
  contents: read
jobs:
  contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 0
      - uses: Ken-Kanike/Airspace/cli@v1.0.0
```

The report appears on the summary page of the run. It needs no key and does not contact Jira.

## Limits

- It reads names and signatures. It does not see a change in behaviour behind the same signature.
- It follows relative imports, and Python imports inside the repository. It does not follow path aliases such as `@/`.
- `rehearse` checks types only in TypeScript. In JavaScript and Python it checks imports, and your tests do the rest.
