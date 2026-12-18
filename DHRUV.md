# Dhruv: start here

The plan changed on December 18. The code, the video and all texts are prepared for you. **You post them.**
Your screens are merged and in the app, and you are named as an owner on the [website](https://ken-kanike.github.io/Airspace/). Thank you.

## Your checklist

- [ ] Wait for Junaid's message that the video is final
- [ ] Upload the video to YouTube as **Public**, with the caption file and the thumbnail
- [ ] Fill in Devpost with Junaid, from [video and submission](airspace/docs/06-video-and-submission.md)
- [ ] Open the video and every link in a private browser window
- [ ] **Submit on Monday, December 21**

Helpful if you have 15 minutes: install Airspace from the judges' link on a site that never had it, follow the [judge instructions](airspace/docs/07-judge-instructions.md), and write down where you got stuck.

The sections below are from the earlier plan. Use them if you want to run the app or connect Codex again.

## Rules

1. Never run `forge register` or `forge create`. Never deploy without `-e dhruv`.
2. Never push to `main`. You change only `airspace/media/` and `airspace/docs/06-video-and-submission.md`, on a branch named `dhruv/<topic>`, with a pull request.
3. Never paste a token or password into Codex, chat or a file.
4. Use only the claims listed in [video and submission](airspace/docs/06-video-and-submission.md). Show real runs only.

## Final pull

```
git switch main
git pull
cd airspace
npm install
npm run verify
forge deploy -e dhruv
forge install -e dhruv --upgrade
```

`npm run verify` must end with **Proof holds.** Run `forge` in PowerShell, never in Git Bash.

## Connect Codex to Airspace

You did this on December 18. If it asks again: `codex mcp login airspace`, choose the site, then **Accept**.
If the site list is empty, the tools are off: Atlassian Administration > Apps > Sites > (site) > Connected apps > airspace > Details > Tools > **Enable tools**.

## Two checks that need you as the second person

> Changed on December 18: Junaid does these with a second account. You do not need to do anything here.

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

Do this straight after the two checks, while Codex is still connected to Junaid's site. It is the rehearsal for the video.

1. **You:** ask Codex: "Use Airspace file-plan for PLAT-2 in the repository test/story, relying on code:src/refunds/calc.ts#calculateRefund." Expect **clear**.
2. **Junaid:** asks Claude Code to file a plan for PLAT-1 in `test/story` that changes `calculateRefund`. Expect **hold**, naming PLAT-2.
3. **Junaid:** asks Claude Code to propose the new shape. Either of you presses **Accept** on the Airspace page.
4. **You:** ask Codex: "Use Airspace check-plan for PLAT-2 in the repository test/story." Expect **clear**, with the agreed shape.
5. Take a screenshot of each step. Write down anything that was confusing.

Afterwards, connect Codex to your own site again: run `codex mcp logout airspace`, then `codex mcp login airspace`, and choose your site.

## What to show in the video

| Moment | Where |
|---|---|
| Agents side by side, as they work | `node demo/crew.mjs replay <run>` plays a real run again. Keep the word REPLAY on screen |
| Two agents pass alone and break together | `npm run proof`, or a run listed in `airspace/docs/trial-results.md` |
| The whole story | "What happened" on the Airspace page |
| Hold, agreement, Accept | The Airspace page |
| Which work lands first | "Landing order" on the Airspace page, before and after Accept |
| A break found before the real merge | `airspace rehearse` in a terminal |
| Why a work item is on hold | The button **Ask Rovo why** on the Airspace page |

## If you are stuck

| Problem | Try |
|---|---|
| `NOT_LOGGED_IN` after you logged in | A `forge` command ran in Git Bash. Run `forge login` again in PowerShell |
| `Request timed out` during deploy | Run the same command again |
| Airspace is missing from Jira | Look under **More** in the tab row |
| The page is blank | `forge logs -e dhruv`, then send it to Junaid |
| Rovo does not know about Airspace | Switch the chat to **Airspace Controller** with the name menu at the top of the Rovo panel |

Stuck for more than 30 minutes? Message Junaid with what you ran and what it said.
