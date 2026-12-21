# Setup guide

Checked on your machine on December 17, 2026: Node.js v22.23.5 and npm 10.9.9 are installed and meet the requirement (Node 20 or later). Git and Forge CLI 16.2.0 are installed.

**State on December 17, 2026:** Junaid's steps 1 to 5 are done. Airspace is registered, deployed to development and installed on his test site.

## Steps

> **On Windows, run every `forge` command in PowerShell, never in Git Bash.** In Git Bash, Forge CLI 16.2.0 runs the wrong `whoami` during its security check, and then deletes your saved login. If you see `NOT_LOGGED_IN` after logging in, this is why: log in again from PowerShell.

1. **Create a free Atlassian account** at https://id.atlassian.com, if you do not have one. Your teammate needs their own.

2. **Install the Forge CLI.** MCP needs version 13.3.0 or higher.

   ```
   npm install -g @forge/cli@latest
   forge --version
   ```

3. **Create an API token** at https://id.atlassian.com/manage-profile/security/api-tokens. Name it `codegeist26`.

   This token works like a password. Do not paste it into chat, code, or any file in this folder.

4. **Log in.** Run this yourself in a terminal and paste the token when asked.

   ```
   forge login
   ```

5. **Create the development site.** Use this rather than a normal Atlassian trial, because Rovo may be missing on trials. The site includes Jira, Confluence, Jira Service Management, Rovo and sample data, and lasts 90 days.

   ```
   forge site provision
   ```

   Run the same command again to check progress or get the site address. You can have only one such site at a time.

6. **Check the site.** Open its address and confirm that you can create a Jira work item, that Confluence opens at `/wiki`, and that Rovo Chat answers.

7. **Invite your teammate** to the site, and add them as a contributor to the app once it exists.

## Put Airspace on your site

The app already exists in `airspace/`, so there is no need for `forge create` or the hello world tutorial.

```
cd airspace
npm install
npm run verify
forge developer-spaces create Airspace
forge register airspace
forge lint
forge deploy
forge install --demo-site
```

Junaid has run all of these once. **Do not run `forge register` again:** it creates a new app and disconnects this one from its storage and installs. Dhruv must not run it either.

Every app must belong to a Developer Space. The person who creates the space is its billing admin and pays for usage above the free amount.

`forge register` writes a real app id into `manifest.yml`. The id is not a secret. It also re-wraps long lines and deletes comments, so keep only the id change.

If `forge deploy` stops with `Request timed out`, run it again. That worked on December 17.

Then test from both sides:

- **In Jira:** open a space, choose Airspace, press **Load sample data**, then **Accept**.
- **From Claude Code:** switch the tools on first, in Atlassian Administration > Apps > Sites > (site) > Connected apps > Airspace. Then run:

  ```
  claude mcp add --transport http airspace https://mcp.atlassian.com/forge/<appId>
  ```

  Type `/mcp` in Claude Code to finish signing in. For Codex: `codex mcp add airspace --url https://mcp.atlassian.com/forge/<appId>`.

`<appId>` is the last part of `app.id` in `manifest.yml`.

Work through the [live checks](../airspace/docs/03-build-plan.md) next.

## Add a teammate

1. GitHub: repository > Settings > Collaborators > Add people.
2. Forge: [developer console](https://developer.atlassian.com/console/myapps/) > Airspace > Contributors > Add contributors, role **Developer**.
3. Point their AI agent to [AGENTS.md](../AGENTS.md).

## Before sharing with judges

- Deploy to the production environment.
- In the developer console, set Distribution to "Sharing" and copy the installation link.
- Install from that link on a different site, as a judge would.
- Copy the App ID from the developer console for the submission form.
