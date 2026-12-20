# Connect Airspace to another MCP client

Use this check to see whether an editor can read plans from Jira without changing a work item. You need an Airspace installation on a Jira site you can access. No deployment is needed.

## Before you start

1. In Atlassian Administration, open **Apps → Sites**, select your site and open **Connected apps → Airspace → Details → Tools**. Check that tools are enabled. Ask the site administrator if needed.
2. Use an empty local folder for this check. Keep your other projects and their MCP settings separate.
3. Pick one tool below. The URL identifies the app. Choose the correct Jira site during Atlassian sign-in. Never put a token in the configuration.

## Gemini CLI

```
gemini mcp add --scope user --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Start `gemini`, type `/mcp auth airspace`, and sign in to Atlassian in the browser. `/mcp` then shows the five tools. [Gemini CLI guide](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md)

## Antigravity

```
agy mcp add airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

This adds Airspace for the Antigravity CLI, app and IDE. Open the list of MCP servers, choose **Authenticate** next to airspace, sign in to Atlassian, and paste the code if it asks for one. Without the CLI, add this to `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "airspace": { "serverUrl": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" }
  }
}
```

[Antigravity guide](https://antigravity.google/docs/ide-mcp)

## Windsurf

These steps follow Atlassian's guide. We have not tested them.

Open Settings > Cascade > MCP servers > Add Server > **Add custom server**, and add:

```json
{
  "mcpServers": {
    "airspace": { "serverUrl": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1" }
  }
}
```

[Atlassian's guide for MCP clients](https://support.atlassian.com/atlassian-ai-gateway/docs/use-rovo-mcp-with-other-supported-mcp-clients/)

## VS Code

For an existing profile, open the Command Palette with **Ctrl+Shift+P**. Choose **MCP: Add Server**, select **HTTP**, enter the following URL and name the server `airspace`. Choose your user profile when asked where to save it.

```text
https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
```

Alternatively, reproduce the isolated Windows test below. Run this in PowerShell with the VS Code `code.cmd` command on PATH. It creates a separate profile in a new temporary directory. Your usual sign-in may need to be repeated there.

```powershell
$dir = Join-Path $env:TEMP ('airspace-vscode-' + [guid]::NewGuid())
$url = 'https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1'
$json = @{name='airspace'; type='http'; url=$url} | ConvertTo-Json -Compress
code.cmd --user-data-dir $dir --add-mcp ($json.Replace('"','\"'))
code.cmd --new-window --user-data-dir $dir --extensions-dir "$dir\extensions" "$dir\User\mcp.json"
```

Review the URL in the server configuration. Start `airspace` from the editor's MCP server controls. If prompted, confirm the server you just added and complete Atlassian sign-in. Continue to the [read check](#check-the-connection).

[VS Code MCP setup and troubleshooting](https://code.visualstudio.com/docs/agent-customization/mcp-servers)

## Cursor

These steps follow Cursor's own guide. We have not tested them.

1. Open the empty folder in Cursor. In that folder create `.cursor/mcp.json` with the following content. If the file already exists, add only the `airspace` entry under `mcpServers` and keep the other entries.

```json
{
  "mcpServers": {
    "airspace": {
      "url": "https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1"
    }
  }
}
```

2. Open the editor's MCP settings, select `airspace` and enable it if needed. Follow the Atlassian sign-in prompt. Check the [client configuration guide](https://cursor.com/docs/context/mcp) if the server is missing.

## Check the connection

In a new agent chat, send this request only if the client can use tools. Use a sample repository so the test does not involve private project data.

> Use only Airspace's list-plans tool for sample/payments. Report the repository name and the number of visible plans and agreements. Do not change any data or files.

Expand the tool call. Check that it used the Airspace server, requested `sample/payments` and returned the matching repository with `plans` and `agreements` arrays. Development installations may append an environment name to the tool. Empty arrays are valid. A chat answer alone does not prove the tool ran.

| What you see | What to check |
|---|---|
| Server missing | Confirm you opened the profile or folder where you added the server. |
| Sign-in succeeds but no tools appear | Verify the selected Jira site and the connected app's tools setting. Restart the server. |
| Server starts but chat makes no call | Check that the chat has access to the server's tools. Inspect the server output locally. |
| The call returns no plans | Check the same repository in Jira. Do not file a plan just to populate the list. |

## Test record

Windows, December 19 and 20, 2026. Each row records the furthest step observed in that client.

| Client | Result |
|---|---|
| VS Code 1.151.0 | The CLI added `airspace` in an isolated profile. The saved HTTP type and URL matched the app. The configuration opened in VS Code. Authentication and tool execution remain unverified. |
| Gemini CLI 0.73.0 | The command saved the right address in an empty test profile, and the server is listed. Authentication and tool execution remain unverified. |
| Antigravity CLI 1.5.30 | Same as Gemini CLI. |
| Cursor, Windsurf | Not tested. |
| Codex, existing development connection | Five Airspace tools were available. The list call returned `sample/payments`, zero visible plans and zero agreements. |
