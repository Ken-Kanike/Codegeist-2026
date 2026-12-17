# Dhruv: start here

You own the screens, then the video and the submission. Junaid owns the engine, the MCP tools and the Forge setup.
This page gets you from zero to running. It takes about an hour, mostly waiting.

## 1. What you need first

- Junaid has added you to the GitHub repository. Accept the email invitation.
- [Node.js](https://nodejs.org) 22.18 or later, and [Git](https://git-scm.com). Check with `node -v` and `git --version`.
- Codex installed and signed in with your own account. Check with `codex --version`.
- Tell Junaid the email address you use for Atlassian, so he can add you to the app.
- You must be old enough to enter (at least the age of majority where you live) and live in an eligible country. Check the [official rules](https://codegeist2026.devpost.com/rules) and tell Junaid today if there is any doubt.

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

`npm install` can take 10 minutes. `npm run verify` must end with **Proof holds.** If it does not, send Junaid the last 20 lines.

## 3. Get your own Atlassian test site

1. Create a free account at https://id.atlassian.com.
2. Install the Forge command line tool: `npm install -g @forge/cli@latest`
3. Create an API token at https://id.atlassian.com/manage-profile/security/api-tokens. It works like a password. Never paste it into Codex, chat or a file.
4. Run `forge login` in a normal terminal and paste the token there.
5. Run `forge site provision`. This gives you a free site with Jira and Rovo for 90 days.

> **Windows:** On Windows, run every `forge` command in PowerShell, never in Git Bash. In Git Bash, Forge CLI 16.2.0 runs the wrong `whoami` during its security check, and then deletes your saved login.

## 4. Put the app on your site

Wait until Junaid says the app is registered and you are a contributor with the **Developer** role. Then, inside `airspace/`:

```
git pull
forge environments create        name it dhruv
forge deploy -e dhruv
forge install -e dhruv --demo-site
```

Your environment is separate from Junaid's, so you cannot break his.

Open your site, open any Jira space, choose **Airspace** in its menu, and press **Load sample data**. You should see one work item on hold.

## 5. Set up Codex

1. Open a terminal in the `Codegeist-2026` folder and run `codex`.
2. Accept the question about trusting this folder. Codex then reads:
   - `AGENTS.md`: the rules for both of us
   - `.codex/config.toml`: a link to Atlassian's official Forge documentation
3. Type `/mcp` and check that `forge` is listed.
4. Optional: `forge skills install --agent codex --scope user` adds Atlassian's own Forge skills.

Paste this as your first message:

> Read AGENTS.md, DHRUV.md and airspace/docs/04-frontend-guide.md. I am Dhruv. Summarise what I own, what I must not touch, and the first task. Do not write code yet.

Then give it one task at a time:

> Do task 1 from airspace/docs/04-frontend-guide.md. Check every UI Kit component and prop with the forge MCP server first. Run npm run verify when done and tell me how to see the result on my site.

## 6. How to work

```
git switch main
git pull
git switch -c dhruv/page-layout
   ... do one task ...
npm run verify
git add <the files you changed>
git commit -m "feat: add summary cards to the page"
git push -u origin dhruv/page-layout
```

Open a pull request on GitHub and tell Junaid. One task, one pull request.

- See changes on your site: `forge deploy -e dhruv`, then reload Jira.
- If you pulled a change to `manifest.yml`: also run `forge install -e dhruv --upgrade`.
- Faster loop: `forge tunnel -e dhruv` shows changes without deploying. It may ask for Docker. If so, keep using deploy.

## 7. Your work, in order

| When | What | Guide |
|---|---|---|
| Fri Dec 18 | Sections 1 to 5 above. Page tasks 1 to 3. Logo | [Frontend guide](airspace/docs/04-frontend-guide.md) |
| Sat Dec 19 | Page tasks 4 to 7. First draft of the video script | [Frontend guide](airspace/docs/04-frontend-guide.md) |
| Sun Dec 20 | Record the demo with Junaid. Screenshots. Edit | [Video and submission](airspace/docs/06-video-and-submission.md) |
| Mon Dec 21 | Upload the video. Fill in Devpost with Junaid. **Submit** | [Video and submission](airspace/docs/06-video-and-submission.md) |
| Tue Dec 22 | Spare day only. Closes at 20:00 UTC | |

## 8. If you are stuck

| Problem | Try |
|---|---|
| `NOT_LOGGED_IN` after you logged in | A `forge` command ran in Git Bash. Run `forge login` again in PowerShell |
| `forge` is not recognised | Close and reopen the terminal |
| Airspace is missing from Jira | `forge install list`, then `forge install -e dhruv --demo-site` |
| The page is blank | `forge logs -e dhruv`, then give Codex the error |
| "You do not have access to this app" | Junaid has not added you as a contributor yet |
| Codex wants to edit `src/core` or `manifest.yml` | Say no. Message Junaid |

Stuck for more than 30 minutes? Message Junaid with what you ran and what it said.
