# Dhruv: start here

Welcome back. Airspace has grown a lot since you built the screens. This guide takes you through it in order: **understand it, run it, test it, then tell Junaid what you think.** After that you look at the competitors and build on it. At the end you post the submission.

**The most important rule: never push to `main`, and never publish anything.** Build on your own branches. Junaid does the final merge. All [rules](#rules) are below.

| Part | What | Time, about |
|---|---|---|
| [1](#part-1-understand-it) | Understand what we have built | 40 minutes |
| [2](#part-2-run-it-on-your-computer) | Run it on your computer | 30 minutes |
| [3](#part-3-test-it-in-jira-as-a-judge) | Test it in Jira, as a judge | 20 minutes |
| [4](#part-4-test-it-with-codex) | Test it with Codex | 30 minutes |
| [5](#part-5-try-to-break-it) | Try to break it | 20 minutes |
| [6](#part-6-report-to-junaid) | Report to Junaid | 20 minutes |
| [7](#part-7-look-at-the-competitors) | Look at the competitors | 1 hour |
| [8](#part-8-build-on-it) | Build on it, on your own branch | As long as you like |
| [9](#part-9-post-the-submission) | Post the submission | Later, when Junaid says so |

Junaid is still building, so some things will change. Testing now still helps: the earlier we find a problem, the easier it is to fix. Part 3 is the most important, because nobody has tested the judges' install link yet.

Keep [DHRUV-REPORT.md](DHRUV-REPORT.md) open and write into it as you go.

## Part 1: understand it

Do these in order. Do not look at the code yet.

- [ ] **Watch the demo video:** [video/airspace-demo-draft.mp4](video/airspace-demo-draft.mp4) (2 minutes). On GitHub, use the download button. It is a first overview with a computer voice. We will make it again at the end.
- [ ] **Read the website** like a stranger: https://ken-kanike.github.io/Airspace/
- [ ] **Read the [public README](https://github.com/Ken-Kanike/Airspace)**. This is what judges see.
- [ ] **Read the [complete documentation](DOCUMENTATION.md)**, sections 1 to 7. Skim the rest.

**Check yourself.** Write your answers into the report, in your own words, without looking them up:

1. What breaks when two agents work at the same time, and why does git not notice?
2. What is the difference between clear, caution and hold?
3. Who can accept an agreement, and why not an agent?
4. What does the landing check compare?
5. What happens to our source code? Where does it go?

## Part 2: run it on your computer

Use PowerShell. Get the newest code first:

```
git switch main
git pull
cd airspace
npm install
```

If git says you have changes that are not committed, stop and ask Junaid. Do not throw them away.

- [ ] **All tests.** `npm run verify` must end with **Proof holds.** It also shows this table, which is our whole idea in two lines:

  | | PAY-12 alone | PAY-14 alone | git merge | merged tests |
  |---|---|---|---|---|
  | Without Airspace | pass | pass | clean | FAIL |
  | With Airspace | pass | FAIL | clean | pass |

  In the second line, PAY-14 fails alone because it already uses the new shape and waits for PAY-12 to land.

- [ ] **Install the scanner** the way a user does:

  ```
  npm install -g https://github.com/Ken-Kanike/Airspace/releases/latest/download/airspace-scanner.tgz
  airspace
  ```

  The second command lists its commands.

- [ ] **See the break with your own eyes.** The proof left two real branches for you:

  ```
  cd demo/.work/without-airspace
  git log --oneline --graph --all
  npm test
  ```

  One test fails, although git merged without a conflict. Look at `src/refunds/calc.ts` and `src/reports/refunds.ts` and find the reason.

- [ ] **Let the scanner find it before the merge:**

  ```
  git switch main
  airspace rehearse --base main --branches PAY-12,PAY-14 --test "npm test"
  ```

  Expect **CLASH** with the name of the broken file, and "Do not merge these together yet."

- [ ] **See what the scanner tells Airspace:**

  ```
  git switch PAY-12
  airspace diff --base main
  cd ../../..
  ```

  Find the old and the new shape of `calculateRefund` in the output.

## Part 3: test it in Jira, as a judge

This uses the released version, the one judges get. You do not need to deploy anything.

**First remove your own version.** The install link refuses a site that already has one. In `airspace/`, in PowerShell:

```
forge uninstall -e dhruv
```

Choose your own site, `one-atlas-u9t4a`, and confirm. Type this yourself, do not let Codex do it. It removes only your test plans in Airspace. Your Jira work items stay.

- [ ] **Install from this link: [Install Airspace on my site](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHuSnjNWHaJsV%2BeTH2YfqKIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBJxF7Gikt1DCl0Pa9dNch9wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMfMu6x6CYEDtkKEUgIBEIA7xneBgD61AEhUz3NfwudXgIQmL9TwtfpCroM%2Fa7TgZXn5Jcy0WUUov%2FF7dOULrV68Ftz%2FySYWvc2atsEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGrH91%2Fu%2FaoU22M8wDwNME9AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMFatGPvksHCOMbFJyAgEQgDslGGBdlIC3EifmtzyB%2Fb7iutUIvZvmfT8P7k0GZpE%2F2hi%2F6Ta5VHnYOeUVSpfziyAKEH7QqA7yny6dywAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEASrtXzLVDF7FSMnYT0Ix2ecAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy3NwHHarc47YUFaA8CARCAO6V7KqY9g25hFfHW%2B0JjfbMtT3MG4ukW8ks%2FrY7R%2BULFzEUYYPkwtpePzy0qN%2FUbxRDWP0KSayOMG0%2BcAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIiAhyNf6hv6atLDlOGOw1n%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJOQmfIWPF6GZc0QhdKMnVJVhPZ%2Fp4R4ucxgRT3KOmSbs6gMxhHwpWw7umDygrkC8AJckM9ubY6vJg9glYtlOIc%2FB4%3D&product=jira).** Do not share it yet. Take a screenshot of the install page.
- [ ] **Follow [path 1 of the judge instructions](airspace/docs/07-judge-instructions.md#path-1-in-jira-only-about-2-minutes)** word for word. Use nothing you know from before. Write down every place where you had to think.
- [ ] **Check these on the way:**

| Do | Expect |
|---|---|
| Open Airspace before you load anything | A helpful empty page, no error |
| Load sample data | `SAMPLE-12` on hold, `SAMPLE-14` on caution, one agreement card |
| Look at the landing order | `SAMPLE-14` first, then `SAMPLE-12` |
| Press **Accept** | Both clear, and the order turns around |
| Load sample data again, then press **Reject** | `SAMPLE-12` stays on hold |
| Press **Ask Rovo why** | Rovo explains the hold and names `calculateRefund` |
| Switch Jira to dark mode, then make the window narrow | Everything stays readable |

## Part 4: test it with Codex

Here Codex plays both agents. You need two work items on your site. Create them if you have none. Below they are called `ABC-1` and `ABC-2`: use your own keys.

**Switch the tools on again**, because this is a new installation: Atlassian Administration > Apps > Sites > your site > Connected apps > airspace > Details > Tools > **Enable tools**. Then sign Codex in again: `codex mcp logout airspace`, then `codex mcp login airspace`, and choose your site.

Ask Codex these, one at a time. Start Codex in an empty folder outside this repository, so it does not read our notes.

| # | Ask Codex | Expect |
|---|---|---|
| 1 | Use Airspace file-plan for ABC-1 in the repository demo/payments. It relies on code:src/calc.ts#total. | **clear** |
| 2 | Use Airspace file-plan for ABC-2 in the repository demo/payments. It changes code:src/calc.ts#total from total(a: number): number to total(a: number, tax: number): number. | **hold**, and it names ABC-1 |
| 3 | Propose that new shape as an agreement with propose-agreement. | A proposal that waits for a person |
| 4 | *You:* open Airspace in Jira, choose `demo/payments`, press **Accept** | Both clear |
| 5 | Use finish-plan for ABC-1 in demo/payments, with scanned set to true and no changes. | **Not landed.** ABC-2 must land first |
| 6 | Use finish-plan for ABC-2 in demo/payments, with scanned set to true and this actual change: code:src/calc.ts#total \| signature \| total(a: number): number ==> total(a: number, tax: string): number | **Not landed, broken.** `tax` is a string here, and we agreed on a number |
| 7 | Do the same again for ABC-2, but with tax: number. | **Landed**, kept |
| 8 | Use finish-plan for ABC-1 again, with scanned set to true and no changes. | **Landed** |

- [ ] All eight steps done
- [ ] Open **What happened** on the page. It tells the same story, newest first
- [ ] Open one of the two work items and look at the **Airspace** panel

In steps 6 and 7 you type the change by hand. In real work the scanner writes it.

## Part 5: try to break it

Spend 20 minutes trying to confuse it. Some ideas:

- Two agents change the same function at the same moment.
- A change that should be harmless, such as a new optional parameter. It should be **caution**, not hold.
- A long or strange function name, or a repository name with a typing mistake.
- The scanner on one of your own projects: `airspace map <file>` or `airspace check --base main`.
- Anything on the page, the website or the README that looks wrong or unclear.

A bug you find now is worth much more than one a judge finds.

**Tests that are still open.** Nobody has done these yet. Do as many as you can:

- [ ] The judges' path on a fresh site (part 3)
- [ ] Two different people on one site, with a hidden work item ([steps](#two-checks-that-need-you-as-the-second-person), together with Junaid)
- [ ] Codex against Claude Code ([steps](#the-full-story-together), together with Junaid)
- [ ] Another AI tool, such as Cursor
- [ ] The Airspace page in Firefox, and in Safari if you have a Mac
- [ ] The website and the public README on a real phone
- [ ] The Airspace page with the keyboard only: can you reach and press everything?
- [ ] The scanner on a real project of yours in TypeScript, and on one in Python

## Part 6: report to Junaid

Fill in [DHRUV-REPORT.md](DHRUV-REPORT.md). It asks for three things: **what you understood**, **what worked and what did not**, and **your ideas**. Honest is better than polite.

Send it like this, or paste it into a message to Junaid:

```
git switch -c dhruv/report
git add DHRUV-REPORT.md
git commit -m "docs: add my test report"
git push -u origin dhruv/report
```

Then open the pull request that GitHub offers you. Junaid merges it.

**Tell Junaid at once, without waiting for the report,** if the install link does not work, or if you ever see a work item that you should not see.

## Part 7: look at the competitors

About 1 hour. Open [gaps and ideas](research/08-gaps-and-ideas.md). All links are there under [links to study](research/08-gaps-and-ideas.md#links-to-study), and the first points too. Check them and go further.

- [ ] Open the demo, the video and the README of each project in the list. Try what can be tried without an account
- [ ] Look through the [Codegeist project gallery](https://codegeist.devpost.com/project-gallery) for projects we have missed. It may stay closed until the contest ends
- [ ] For each project, write down what it does **better** than us, and what it misses
- [ ] Finish with the **three most important things we are missing**

Use public pages only. Do not contact them, do not copy their code or texts, and do not tell anyone what we are building.

Save your notes on a branch, `dhruv/competitors`, and open a pull request.

## Part 8: build on it

Choose from the [list of ideas](research/08-gaps-and-ideas.md#ideas-to-build-best-first), or from your own. Tell Junaid which one before you start, so you do not both build the same thing.

```
git switch main
git pull
git switch -c dhruv/browser-demo
```

Work in small commits. Push the branch whenever you stop, even if it is not finished:

```
git push -u origin dhruv/browser-demo
```

When it is ready, open a pull request and write: what it does, how you tested it, and a screenshot. Junaid merges it. It is fine if an idea does not work out. Write down why.

## Part 9: post the submission

**Not yet.** We are still building, and the video will be made again. Start when Junaid tells you that the video is final.

- [ ] Upload the video to YouTube as **Public**, with the caption file and the [thumbnail](airspace/media/thumbnail.png)
- [ ] Fill in Devpost with Junaid, from [video and submission](airspace/docs/06-video-and-submission.md)
- [ ] Open the video and every link in a private browser window
- [ ] **Submit on Monday, December 21**

## Two checks that need you as the second person

> **Later, and only together with Junaid.** He tells you when. This is still open in the plan.

Do these with Junaid, on **his** site. They prove that Airspace knows who is who and hides what you may not see. Accept the invitation to his site first. You should be a normal user there, not an admin.

**Junaid prepares:**

1. Files a plan for `PLAT-1` in the repository `test/two-users`.
2. Creates a work item in a space that you cannot open, and files a plan for it in the same repository.

**You do:**

1. Connect Codex to his site: run `codex mcp logout airspace`, then `codex mcp login airspace`, and choose `one-atlas-fiju`.
2. Ask Codex each of these:

| # | Ask Codex | Expect |
|---|---|---|
| 1 | Use Airspace file-plan for PLAT-2 in the repository test/two-users, relying on code:src/calc.ts#total | It works. The plan is yours |
| 2 | Use Airspace file-plan for PLAT-1 in the repository test/two-users, relying on code:src/calc.ts#total | Refused, because Junaid filed that plan |
| 3 | Use Airspace list-plans for the repository test/two-users and show me the raw result | `hiddenPlans` is 1, and the hidden work item's key appears nowhere |

3. Open the Airspace page on his site and choose `test/two-users`. The hidden key must not appear there either.
4. Send Junaid the results. **If the hidden key appears anywhere, tell him at once.** That is fixed before anything else.

### The full story, together

Do this straight after the two checks, while Codex is still connected to Junaid's site.

1. **You:** ask Codex: "Use Airspace file-plan for PLAT-2 in the repository test/story, relying on code:src/refunds/calc.ts#calculateRefund." Expect **clear**.
2. **Junaid:** asks Claude Code to file a plan for PLAT-1 in `test/story` that changes `calculateRefund`. Expect **hold**, naming PLAT-2.
3. **Junaid:** asks Claude Code to propose the new shape. Either of you presses **Accept** on the Airspace page.
4. **You:** ask Codex: "Use Airspace check-plan for PLAT-2 in the repository test/story." Expect **clear**, with the agreed shape.
5. Take a screenshot of each step. Write down anything that was confusing.

Afterwards, connect Codex to your own site again: run `codex mcp logout airspace`, then `codex mcp login airspace`, and choose your site.

## Rules

1. **Never push to `main`.** Work on a branch named `dhruv/<topic>`, push that branch, and open a pull request. One topic per branch.
2. **Never merge.** Junaid reviews and does the final merge himself.
3. **Never publish anything.** No change in the public repository `Airspace`, no `tools/publish.mjs`, no tag or release, no website, no post, no video, until Junaid says so.
4. On your branch you may change code and documents, but **not** `airspace/manifest.yml`, `package.json`, `package-lock.json`, `.github/`, `tools/`, `AGENTS.md`, `CLAUDE.md`, `PLAN.md` or `JUNAID.md`. If you need one of them, ask Junaid.
5. `npm run verify` must end with "Proof holds." before every commit.
6. Never run `forge register` or `forge create`. Run `forge deploy` and `forge install` only with `-e dhruv`, and only after part 3 is finished. If Forge asks you to remove the judges' version first, ask Junaid.
7. Never paste a password or token into Codex, chat or a file.
8. Never share the install link or anything from this private repository.

## If you are stuck

| Problem | Try |
|---|---|
| The install link says "App already installed" | Your own version is still there. Do the first step of part 3 |
| `NOT_LOGGED_IN` after you logged in | A `forge` command ran in Git Bash. Run `forge login` again in PowerShell |
| `Request timed out` | Run the same command again |
| Airspace is missing from Jira | Look under **More** in the tab row |
| The page is blank | Reload once. If it stays blank, send Junaid a screenshot and the time |
| Codex does not see the tools, or the site list is empty | The tools are off. See the start of part 4 |
| Rovo does not know about Airspace | Switch the chat to **Airspace Controller** with the name menu at the top of the Rovo panel |
| A plan has disappeared | Plans expire 8 hours after they were filed. File it again |

Stuck for more than 30 minutes? Message Junaid with what you ran and what it said.
