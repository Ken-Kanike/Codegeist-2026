# Airspace scanner

Reads your code on your own machine and names what other code depends on. It sends nothing anywhere.
Reads TypeScript, JavaScript and Python. Needs Node.js 22.18 or later and git.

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
