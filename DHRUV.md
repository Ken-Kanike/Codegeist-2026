# Dhruv: start here

Welcome back. Airspace has grown a lot since you built the screens. This guide takes you through it in order: **understand it, run it, test it, then tell Junaid what you think.** At the end you post the submission.

| Part | What | Time, about |
|---|---|---|
| [1](#part-1-understand-it) | Understand what we have built | 40 minutes |
| [2](#part-2-run-it-on-your-computer) | Run it on your computer | 30 minutes |
| [3](#part-3-test-it-in-jira-as-a-judge) | Test it in Jira, as a judge | 20 minutes |
| [4](#part-4-test-it-with-codex) | Test it with Codex | 30 minutes |
| [5](#part-5-try-to-break-it) | Try to break it | 20 minutes |
| [6](#part-6-report-to-junaid) | Report to Junaid | 20 minutes |
| [7](#part-7-post-the-submission) | Post the submission | Later, when Junaid says so |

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

- [ ] **Install from the link.** It is in [video and submission](airspace/docs/06-video-and-submission.md#links-for-devpost), in the row "Install link". Do not share it: it is for judges only. Take a screenshot of the install page.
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

## Part 7: post the submission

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

1. Work on a branch named `dhruv/<topic>` and open a pull request. Never push to `main`.
2. You change only `DHRUV-REPORT.md`, `airspace/media/` and `airspace/docs/06-video-and-submission.md`. Found a bug elsewhere? Describe it in the report, and Junaid fixes it.
3. Never run `forge register`, `forge create` or `forge deploy`, except with `-e dhruv` when Junaid asks for it.
4. Never paste a password or token into Codex, chat or a file.
5. Never share the install link or anything from this private repository.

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
