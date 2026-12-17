# Setup guide

Checked on your machine on December 17, 2026: Node.js v22.23.5 and npm 10.9.9 are installed and meet the requirement (Node 20 or later). Git is installed. **The Forge CLI is not installed yet.**

## Steps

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

## First technical test

Before building anything real, prove that the riskiest path works. Follow Atlassian's [hello world MCP tutorial](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/):

```
forge create --template blank
forge module add
forge deploy
forge install --demo-site
```

`forge module add` is interactive: choose Rovo, then `rovo:mcp`.

Then test it from both sides:

- **From Rovo Chat:** create an agent, and under Tools add our tool from Connected apps.
- **From Claude Code:** a site admin first turns the tools on in Atlassian Administration > Apps > Sites > (site) > Connected apps. Then run:

  ```
  claude mcp add --transport http airspace https://mcp.atlassian.com/forge/<appId>
  ```

  Use `/mcp` in Claude Code to finish signing in.

If both work, the main technical risk is gone.

## Before sharing with judges

- Deploy to the production environment.
- In the developer console, set Distribution to "Sharing" and copy the installation link.
- Install from that link on a different site, as a judge would.
- Add the `app.rovo` metadata to the manifest. It becomes mandatory on January 5, 2027, the day judging starts.
- Copy the App ID from the developer console for the submission form.
