# Dhruv: what to do now

The code, the website, the documents **and the video** are finished. Two things are left for you: **test the live install link**, and **make the Devpost submission**.

> **The video is already public: https://youtu.be/gtmeWq_wriE**
> Junaid uploaded it on December 20. **Do not make or upload a video again.** On Devpost you only paste this link.

**Submissions close on Tuesday, December 22, 2026, 20:00 UTC. We submit on Monday, December 21.**

| # | What | When | Time, about |
|---|---|---|---|
| [1](#1-get-the-newest-version) | Get the newest version | Now | 5 minutes |
| [2](#2-test-the-live-install-link) | **Test the live install link. Nobody has done this yet** | Now, before everything else | 20 minutes |
| [3](#3-what-you-make-for-the-submission) | Make the submission | Start the draft now, post it when Junaid says yes | 1 hour |
| [4](#4-good-to-have) | More tests, only if there is time | Later | |

Tell Junaid at once if the install link does not work. Then we still have time to fix it.

## 1. Get the newest version

Use PowerShell:

```
git switch main
git pull
```

If git says you have changes that are not committed, stop and ask Junaid. Do not throw them away.

Read the [website](https://ken-kanike.github.io/Airspace/) and [every feature and button](airspace/docs/features.md) once. You will need both for the submission.

## 2. Test the live install link

This is version 1.1.4, the one that judges get.

**First remove your own version.** The link refuses a site that already has one. In `airspace/`, in PowerShell:

```
forge uninstall -e dhruv
```

Choose your own site and confirm. Type this yourself, do not let Codex do it. It removes only your test plans in Airspace. Your Jira work items stay.

- [ ] **Open [Install Airspace](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira)**, choose your site, and install. Take a screenshot of the install page
- [ ] **Follow [path 1 of the judge instructions](airspace/docs/07-judge-instructions.md#path-1-in-jira-only-about-2-minutes)** word for word. Use nothing you know from before. Write down every place where you had to think
- [ ] **Check these on the way:**

| Do | Expect | OK? |
|---|---|---|
| Look at the Airspace tab and the panel in a work item | Our logo: two paths on a dark blue square. The install page and Rovo show a plain picture instead. We know that | |
| Open Airspace before you load anything | A helpful empty page, no error | |
| Press **Load sample data** | `SAMPLE-12` on hold, `SAMPLE-14` on caution, one agreement card | |
| Look at the landing order | `SAMPLE-14` first, then `SAMPLE-12` | |
| Press **Help me decide** | Rovo compares both shapes, and says what Accept and Reject do | |
| Press **Accept** | Both clear, and the order turns around | |
| Load sample data again, then press **Reject** | `SAMPLE-12` stays on hold | |
| Press **Ask Rovo why** | Rovo explains the hold and names `calculateRefund` | |
| Press **Give me a summary** | Rovo sums up `sample/payments` | |
| In Rovo chat, ask Airspace Controller: "What is in progress in our repository?" | It names `sample/payments`, and invents nothing | |
| Switch Jira to dark mode, then make the window narrow | Everything stays readable | |
| Open the website and the public README on your phone | Everything is readable, and every link works | |

**Send Junaid:** "works" or "does not work", the table, and your screenshots.

## 3. What you make for the submission

All texts, links and pictures are ready in [video and submission](airspace/docs/06-video-and-submission.md). You put them together on Devpost. Nothing is left to do on YouTube.

| # | What you make | What you need | State |
|---|---|---|---|
| 1 | **The Devpost page as a draft.** Name, tagline, category *Apps for Software Teams*, bonus *Best app with Atlassian MCP*, and the long text | [Devpost text](airspace/docs/06-video-and-submission.md#devpost-text-draft) | You can start now |
| 2 | **The picture gallery**, in the order given there, with one short caption for each picture | [Pictures](airspace/media) and [their order](airspace/docs/06-video-and-submission.md#links-for-devpost) | You can start now |
| 3 | **The links:** code, website, browser demo, install link, testing instructions, app ID | [Links](airspace/docs/06-video-and-submission.md#links-for-devpost) | You can start now |
| 4 | **The team:** both of us, added on Devpost | Our Devpost accounts | You can start now |
| 5 | **The answer about building with Forge.** Specific and honest: what was good, what cost us time | Your own words, and [what went wrong](DOCUMENTATION.md#16-what-went-wrong-and-what-we-learned) | You can start now |
| 6 | ~~The YouTube video~~ | Nothing. [It is public](https://youtu.be/gtmeWq_wriE) | **Done by Junaid** |
| 7 | **The video link** on Devpost | Paste `https://youtu.be/gtmeWq_wriE` | You can start now |
| 8 | **The final check:** open the video and every link in a private browser window | [Final checks](airspace/docs/06-video-and-submission.md#final-checks-before-you-press-submit) | Wait |
| 9 | **Submit**, together with Junaid | Part 2 worked, and Junaid said yes | Monday, December 21 |

Use only the [claims we may use](airspace/docs/06-video-and-submission.md#claims-we-may-use). Do not add numbers, and never write "first", "only" or "guarantees".

## 4. Good to have

Only if parts 2 and 3 are done.

### Test it with Codex

You need two work items on your site. Below they are called `ABC-1` and `ABC-2`: use your own keys.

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

### Two checks that need you as the second person

Do these with Junaid, on **his** site. They prove that Airspace knows who is who and hides what you may not see. Accept the invitation to his site first. You should be a normal user there, not an admin.

**Junaid prepares:**

1. Files a plan for `PLAT-1` in the repository `test/two-users`.
2. Creates a work item in a space that you cannot open, and files a plan for it in the same repository.

**You do:**

1. Connect Codex to his site: run `codex mcp logout airspace`, then `codex mcp login airspace`, and choose his site.
2. Ask Codex each of these:

| # | Ask Codex | Expect |
|---|---|---|
| 1 | Use Airspace file-plan for PLAT-2 in the repository test/two-users, relying on code:src/calc.ts#total | It works. The plan is yours |
| 2 | Use Airspace file-plan for PLAT-1 in the repository test/two-users, relying on code:src/calc.ts#total | Refused, because Junaid filed that plan |
| 3 | Use Airspace list-plans for the repository test/two-users and show me the raw result | `hiddenPlans` is 1, and the hidden work item's key appears nowhere |

3. Open the Airspace page on his site and choose `test/two-users`. The hidden key must not appear there either.
4. Send Junaid the results. **If the hidden key appears anywhere, tell him at once.** That is fixed before anything else.

Afterwards, connect Codex to your own site again.

## Rules

1. **Never push to `main`.** Work on a branch named `dhruv/<topic>`, push that branch, and open a pull request. One topic per branch.
2. **Never merge.** Junaid reviews and does the final merge himself.
3. **Never publish anything** before Junaid says so: no change in the repository `Airspace`, no `tools/publish.mjs`, no tag, release, website or post, and no Submit button. The video is already online: do not upload it a second time.
4. On your branch you may change code and documents, but **not** `airspace/manifest.yml`, `package.json`, `package-lock.json`, `.github/`, `tools/`, `AGENTS.md`, `CLAUDE.md` or `PLAN.md`. If you need one of them, ask Junaid.
5. `npm run verify` must end with "Proof holds." before every commit.
6. Never run `forge register` or `forge create`. Run `forge deploy` and `forge install` only with `-e dhruv`, and only after part 2 is finished.
7. Never paste a password or token into Codex, chat or a file.

## If you are stuck

| Problem | Try |
|---|---|
| The install link says "App already installed" | Your own version is still there. Do the first step of part 2 |
| `NOT_LOGGED_IN` after you logged in | A `forge` command ran in Git Bash. Run `forge login` again in PowerShell |
| `Request timed out` | Run the same command again |
| Airspace is missing from Jira | Look under **More** in the tab row |
| The page is blank | Reload once. If it stays blank, send Junaid a screenshot and the time |
| Codex does not see the tools, or the site list is empty | The tools are off. See [Test it with Codex](#test-it-with-codex) |
| Rovo does not know about Airspace | Switch the chat to **Airspace Controller** with the name menu at the top of the Rovo panel |
| A plan has disappeared | Plans expire 8 hours after they were filed. File it again |

Stuck for more than 30 minutes? Message Junaid with what you ran and what it said.
