# Platform facts

From Atlassian's developer documentation and the Forge CLI 16.2.0, read or run on December 17, 2026.

## Free AI and credits

| Question | Answer |
|---|---|
| Does Codegeist give AI credits? | **No.** The [Devpost page](https://codegeist2026.devpost.com/) and an [Atlassian forum thread](https://community.developer.atlassian.com/t/codegeist-2026-are-free-forge-llm-credits-available-for-hackathon-participants/103997) say so, according to our search. It suggests Rovo instead |
| Is Forge LLMs free? | **No.** [No free amount](https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api-pricing/). Every token is billed to the developer |
| What is free? | A [demo site](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/) for 90 days with Jira, Confluence, Jira Service Management and Rovo |
| Is hosting free? | Yes at our size: [200,000 GB-seconds of functions and 0.1 GB each of storage reads and writes a month](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) |
| Do we need Groq or Gemini keys? | **No.** Our rules make the decisions and Rovo explains them |

**Groq and Grok are different.** Groq (groq.com) hosts open models and has a free tier. Grok is xAI's model. Free limits change often and the sources we found disagree, so check the provider's own page before depending on them. Calling either from the app would also send customer data outside Atlassian.

## MCP (`rovo:mcp`)

- [Preview, fully supported](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/). One module per app, up to 50 tools.
- Address for outside tools: `https://mcp.atlassian.com/forge/<appId>`. Sign-in uses OAuth in the browser.
- Off by default for outside tools. A site admin switches each tool on.
- The user's own Jira permissions apply.
- Tool inputs can be text, whole numbers, numbers or true/false. No lists or objects.
- Tools stop after 55 seconds.
- **Seen live on December 17:** from the development environment, tool names end in `_development`, for example `file-plan_development`. Not yet checked in production.
- **One switch for all tools:** Connected apps > airspace > Details > Tools > Enable tools. While it is off, the site list on the sign-in page is empty.
- **Not in the docs:** the CLI rejects tool descriptions over 255 characters.
- **`app.rovo` is required from January 5, 2027.** CLI 16.2.0 accepted it on December 17 after the app was registered, in lint and in deploy. It had rejected it earlier that day, before registration.

## Skills (`rovo:skill`)

- [Preview](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-skill/). A folder with `SKILL.md`. The folder name must match the skill name.
- Scripts inside a skill are not supported, so the scanner lives in `cli/`.
- The CLI warns if the skill does not mention every tool it lists.

## Storage

- [Conditional transactions](https://developer.atlassian.com/platform/forge/storage-reference/entities-transactions/) write only if a stored value still matches. This is how two simultaneous plans stay safe.
- Create-only writes use `keyPolicy: FAIL_IF_EXISTS`.
- Expired data can stay readable for up to 48 hours, so we check times ourselves.
- Keys cannot contain `/`.

## Working as two people

- [Contributors](https://developer.atlassian.com/platform/forge/contributors/) with the Developer role can deploy to development and staging, not production.
- `forge environments create` gives each person a separate copy.
- Each developer gets one free demo site.

## Atlassian's own help for AI coding tools

- Forge documentation server: `https://mcp.atlassian.com/v1/forge/mcp`. Already set up for Claude Code and Codex in this repository.
- `forge skills install` adds [Atlassian's Forge skills](https://developer.atlassian.com/platform/forge/ai-development-toolkit/forge-developer-skills/). The useful ones for us are `forge-debugger`, `forge-security-review` and `forge-app-review`.

## Not checked

- Anything on a live site. See the live checks in the [build plan](../airspace/docs/03-build-plan.md).
- The current official rules page. It blocks automated reading. A person must read it.
