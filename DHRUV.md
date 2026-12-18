# Dhruv: start here

You own the screens, then the video and the submission. Junaid owns the engine, the MCP tools and the Forge setup.
Work through this page from top to bottom. Sections 1 to 6 take about an hour, mostly waiting.

## Your checklist

- [ ] Accept the three invitations (section 1)
- [ ] Get the code and run the checks (section 2)
- [ ] Get your own test site (section 3)
- [ ] Put Airspace on your site (section 4)
- [ ] Set up Codex (section 5)
- [ ] Connect Codex to Airspace (section 6)
- [ ] Page tasks 1, 2 and 3 (section 8 and the [frontend guide](airspace/docs/04-frontend-guide.md))
- [ ] The two checks and the full story with Junaid (section 7). Message him when you are ready
- [ ] Page tasks 4 to 7, the panel, the logo
- [ ] Rehearse the [video script](airspace/docs/06-video-and-submission.md)
- [ ] Follow the [judge instructions](airspace/docs/07-judge-instructions.md) on your site (Sunday)
- [ ] Record, upload, fill in Devpost, submit

You do not have to wait for Junaid for anything except section 7 and the Sunday install link.

## Where we are (evening of December 17)

The app runs on Junaid's live Jira site. These work there:

- The Airspace page: load sample data, then accept an agreement. Both plans turn clear.
- The panel on a work item.
- The Rovo agent: it explains why a work item is on hold.
- Claude Code: it files and reads plans through the MCP tools.
- A real agent test: Claude Code got a normal coding task, filed a plan without being told, stopped on hold and proposed an agreement.
- Two agents filing clashing plans within a second of each other: the second went on hold in 4 of 4 tries.

Still open: two checks that need a second person (you, section 7), the finished screens (you), the agent trial, the video.

## Four things you must not do

1. **Never run `forge register` or `forge create`.** The app is already registered. Registering again makes a different app.
2. **Never deploy without `-e dhruv`.** Without it, you replace the version on Junaid's site.
3. **Never push to `main`.** Work on your own branch and open a pull request. Junaid merges it.
4. **Never paste a token or password** into Codex, chat or a file.

You change only these: `airspace/src/frontend/`, `airspace/static/`, `airspace/media/` and `airspace/docs/06-video-and-submission.md`. Everything else belongs to Junaid, who is changing it at the same time. Codex gets the same rules from [AGENTS.md](AGENTS.md).

## 1. What you need first

Junaid has sent you three invitations. Each should arrive as an email. Look in spam too. If one is missing, tell him which.

- [ ] Access to the GitHub repository. Accept it.
- [ ] Contributor on the app, with the **Developer** role. Afterwards you should see **airspace** in the [developer console](https://developer.atlassian.com/console/myapps/).
- [ ] An invitation to his test site, `one-atlas-fiju.atlassian.net`. You need it for section 7 only.

On your computer:

- [ ] [Node.js](https://nodejs.org) 22.18 or later, and [Git](https://git-scm.com). Check with `node -v` and `git --version`.
- [ ] Codex, signed in with your own account. Check with `codex --version`.

You must also be old enough to enter (at least the age of majority where you live) and live in an eligible country. Check the [official rules](https://codegeist2026.devpost.com/rules). Tell Junaid today if there is any doubt.

You can do sections 2 and 3 before the app invitation arrives.

## 2. Get the code

```
git clone https://github.com/Ken-Kanike/Codegeist-2026.git
cd Codegeist-2026
git config user.name "Your Name"
git config user.email "the email on your GitHub account"
cd airspace
npm install
npm run verify
```

Already cloned it? Run `git switch main` and `git pull` first, because a lot changed on December 17.

`npm install` can take 10 minutes. `npm run verify` must end with **Proof holds.** If it does not, send Junaid the last 20 lines.

## 3. Get your own Atlassian test site

> **Windows:** run every `forge` command in PowerShell, never in Git Bash. In Git Bash, Forge CLI 16.2.0 runs the wrong `whoami` during its security check, and then deletes your saved login.

1. Create a free account at https://id.atlassian.com/signup, if you have not done so.
2. Install the Forge command line tool: `npm install -g @forge/cli@latest`
3. Create an API token at https://id.atlassian.com/manage-profile/security/api-tokens. It works like a password.
4. Run `forge login` in a normal terminal and paste the token there.
5. Run `forge site provision`. This gives you a free site with Jira and Rovo for 90 days. If it says it timed out, the work continues in the background. Run the same command again after a few minutes to get the address.

**You will get many emails** from a name like `provision-fy26-5-bot`. They are the sample data being added to your site. You can ignore them. To hide them in Gmail, filter on that name in the subject, not on all mail from Atlassian.

## 4. Put the app on your site

You need the **Developer** role first. Then, inside `airspace/`:

```
git pull
forge environments create -e dhruv
forge deploy -e dhruv
forge install -e dhruv --demo-site
```

Choose **Jira** if it asks which Atlassian app. If the deploy says `Request timed out`, run it again.

Your environment is separate from Junaid's, so you cannot break his as long as you always use `-e dhruv`.

**See it in Jira:**

1. Open your site, then **Spaces**, then **Platform Development**. Any space with "software" in its type works.
2. Look for **Airspace** in the row of tabs. If it is not there, click **More** at the end of the row.
3. Press **Load sample data**. Expect `SAMPLE-12` on hold, `SAMPLE-14` on caution, and a card marked **Agreement needed**.
4. Press **Accept**. Both turn clear.

**See the panel:** open a work item such as `/browse/PLAT-1` on your site. Click the hexagon icon under the title and choose **Airspace**.

## 5. Set up Codex

1. Open a terminal in the `Codegeist-2026` folder and run `codex`.
2. Accept the question about trusting this folder. Codex then reads:
   - `AGENTS.md`: the rules for both of us
   - `.codex/config.toml`: a link to Atlassian's official Forge documentation
3. Type `/mcp` and check that `forge` is listed.
4. Optional: `forge skills install --agent codex --scope user` adds Atlassian's own Forge skills.

Paste this as your first message:

> Read AGENTS.md, DHRUV.md and airspace/docs/04-frontend-guide.md. I am Dhruv, so the section "If your user is Dhruv" applies to you. Tell me which paths you may change, which commands you must never run, which branch we are on, and what the first task is. Do not write code yet.

Check the answer. It must name the four paths above, and say that you need a `dhruv/` branch. If it does not, ask it to read `AGENTS.md` again.

Then give it one task at a time:

> Do task 1 from airspace/docs/04-frontend-guide.md on a new branch called dhruv/summary-row. Check every UI Kit component and prop with the forge MCP server first. Change only the paths I own. Run npm run verify when done and tell me how to see the result on my site.

Before you commit, paste this:

> Follow "Before every commit" in AGENTS.md. Show me the list of changed files and confirm that each one is in my paths.

If Codex says it must change another file, do not allow it. Copy its reason and send it to Junaid.

## 6. Connect Codex to Airspace

The video shows Codex and Claude Code working together, so this must work before Sunday. **Codex is your part:** Junaid does not have it, so you are the first to try this. Do it early and tell him how it goes.

1. **Turn the tools on.** Open https://admin.atlassian.com, then **Apps > Sites > (your site) > Connected apps > airspace**. At the bottom of **Details**, under **Tools**, click **Enable tools**. Leave everything else as it is.
2. **Add the server:**

   ```
   codex mcp add airspace --url https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
   ```

3. **Sign in.** If no browser page opens, run `codex mcp login airspace`. Choose **your own site**, then **Accept**. If the site list is empty, the tools are still off: go back to step 1.
4. **Test it.** Load the sample data in Jira, start a new Codex session and ask:

   > Use the Airspace list-plans tool for the repository sample/payments and show me the result.

Expect `SAMPLE-12` and `SAMPLE-14`. The tool names may have an ending. On Junaid's site it is `_development`, for example `list-plans_development`. That is normal.

## 7. Two checks that need you as the second person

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

## 8. How to work

```
git switch main
git pull
git switch -c dhruv/page-layout
   ... do one task ...
npm run verify
git status --short              only files in your paths
git add <the files you changed>
git commit -m "feat: add summary cards to the page"
git push -u origin dhruv/page-layout
```

Open a pull request at https://github.com/Ken-Kanike/Codegeist-2026/pulls and tell Junaid. One task, one pull request, with a screenshot. Do not merge it yourself.

Next task: start again from `git switch main` and `git pull`. If git reports a conflict, do not let Codex guess. Send Junaid a screenshot.


- See changes on your site: `forge deploy -e dhruv`, then reload Jira.
- If you pulled a change to `manifest.yml`: also run `forge install -e dhruv --upgrade`.
- Faster loop: `forge tunnel -e dhruv` shows changes without deploying. It may ask for Docker. If so, keep using deploy.

## 9. What the live screens look like today

The data is right and the buttons work. These are the weak spots we saw. The task numbers are in the [frontend guide](airspace/docs/04-frontend-guide.md).

| What we saw | Task |
|---|---|
| No counts at the top | 1 |
| The agreement card shows the new shape, but not the old one or what accepting does | 2 |
| Names are shown raw, such as `code:src/refunds/calc.ts#calculateRefund` | 3 |
| The table says "hold" but not why, and shows the caution row above the hold row | 4 |
| Nothing marks the sample data as sample data. Accepting shows no success message | 5 |
| **Load sample data** is stretched across the whole page | 5 |
| Verdicts are in small letters: "hold" should be "Hold" | Colours table |

Jira already prints the title "Airspace" above the page, so do not add a second one.

## 10. Your work, in order

| When | What | Guide |
|---|---|---|
| Fri Dec 18 | Sections 1 to 7 above. Page tasks 1 to 3. Logo. Read the official rules and the submission form | [Frontend guide](airspace/docs/04-frontend-guide.md) |
| Sat Dec 19 | Page tasks 4 to 7, then the panel. Rehearse the video script once and note problems. The text for task 6 is ready in the guide | [Frontend guide](airspace/docs/04-frontend-guide.md) |
| Sun Dec 20 | Follow the judge instructions with the real install link. Record the demo with Junaid. Screenshots. Edit | [Judge instructions](airspace/docs/07-judge-instructions.md), [video and submission](airspace/docs/06-video-and-submission.md) |
| Mon Dec 21 | Upload the video. Fill in Devpost with Junaid. **Submit** | [Video and submission](airspace/docs/06-video-and-submission.md) |
| Tue Dec 22 | Spare day only. Closes at 20:00 UTC | |

If Friday gets tight, do the setup and section 7 first. The logo can wait until Saturday.

**What Junaid does meanwhile:** reviews your pull requests, tests the landing check, runs the Claude Code side of the agent trial, fixes what it finds, and makes the production release on Sunday. You run the Codex side.

## 11. If you are stuck

| Problem | Try |
|---|---|
| `NOT_LOGGED_IN` after you logged in | A `forge` command ran in Git Bash. Run `forge login` again in PowerShell |
| `forge` is not recognised | Close and reopen the terminal |
| `Request timed out` during deploy | Run the same command again |
| Airspace is missing from Jira | Look under **More** in the tab row. Then try `forge install list` and `forge install -e dhruv --demo-site` |
| The page is blank | `forge logs -e dhruv`, then give Codex the error |
| "You do not have access to this app" | Junaid has not added you as a contributor yet |
| The site list is empty when Codex signs in | Turn the tools on: section 6, step 1 |
| **Accept** is grey when Codex signs in | Choose a site first |
| Rovo does not know about Airspace | Switch the chat to **Airspace Controller** with the name menu at the top of the Rovo panel |
| Codex wants to edit `src/core` or `manifest.yml` | Say no. Message Junaid |

Stuck for more than 30 minutes? Message Junaid with what you ran and what it said.

At the end of each day, send Junaid three lines: what is done, what is open, what blocks you.

## 12. All links

| What | Link |
|---|---|
| Code | https://github.com/Ken-Kanike/Codegeist-2026 |
| Your pull requests | https://github.com/Ken-Kanike/Codegeist-2026/pulls |
| Create an Atlassian account | https://id.atlassian.com/signup |
| Create an API token | https://id.atlassian.com/manage-profile/security/api-tokens |
| The app in the developer console | https://developer.atlassian.com/console/myapps/ |
| Settings of your test site | https://admin.atlassian.com |
| Junaid's test site (section 7 only) | https://one-atlas-fiju.atlassian.net |
| UI Kit components | https://developer.atlassian.com/platform/forge/ui-kit/components/ |
| Contest rules | https://codegeist2026.devpost.com/rules |
| Your screens, task by task | [Frontend guide](airspace/docs/04-frontend-guide.md) |
| Video, claims we may use, Devpost text | [Video and submission](airspace/docs/06-video-and-submission.md) |
| What judges will follow | [Judge instructions](airspace/docs/07-judge-instructions.md) |
| What the product does | [Product spec](airspace/docs/01-product-spec.md) |
| Rules for both AIs | [AGENTS.md](AGENTS.md) |
