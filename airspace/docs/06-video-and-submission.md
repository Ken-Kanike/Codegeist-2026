# Video and submission (Dhruv)

## What you produce

| Item | Detail | Due |
|---|---|---|
| Demo video | Under 5 minutes, aim for 3. **Public** on YouTube, not unlisted | Mon Dec 21 |
| Thumbnail | 1280 x 720, readable when small | Mon Dec 21 |
| 4 to 6 screenshots | 3:2 ratio | Sun Dec 20 |
| Logo | See the frontend guide | Fri Dec 18 |
| Devpost text | Draft below | Sun Dec 20 |
| Testing instructions | Junaid writes, you follow them on a clean site to prove they work | Sun Dec 20 |

Read the [official rules](https://codegeist2026.devpost.com/rules) and the submission form on Friday. If they disagree with this page, they win. Tell Junaid.

## Video script (about 3 minutes)

| Time | Picture | Words |
|---|---|---|
| 0:00 | Terminal: `npm run proof`, first row | "Two branches. Both pass their tests. Git merges them with no conflict. And the result is broken." |
| 0:15 | The two files side by side, one name highlighted | "One changed a function. The other still calls the old version. They never touched the same file, so git had nothing to say." |
| 0:35 | Logo | "This is Airspace, for Jira. It lets agents agree before they build." |
| 0:45 | Codex files PAY-14: clear | "Codex starts a refund report. It tells Airspace which function it relies on." |
| 1:05 | Claude Code files PAY-12: hold | "Claude Code wants to change that function. Airspace says hold, and says why." |
| 1:30 | Agreement card, press Accept | "Claude proposes the new shape. A person accepts it. Now both can keep going." |
| 1:55 | Both agents finish, landing check | "Before merging, Airspace compares the real code with the promise." |
| 2:15 | Merge, tests pass | "Same two tasks. This time it works." |
| 2:30 | Rovo explains the hold | "Anyone can ask Rovo what is going on." |
| 2:45 | Architecture picture | "The rules are fixed, so the same plans always get the same answer. Code stays on your machine. Everything runs on Atlassian." |
| 3:00 | Logo and link | "Airspace. Agree before you build." |

### Recording

- Record real runs. You may cut waiting time. Put "waiting time cut" on screen when you do. Never stage a result.
- 1920 x 1080, large fonts, notifications off, bookmarks bar hidden.
- Check every frame for tokens, email addresses and private tabs.
- Music only if it is clearly licensed for this use. No music is fine.
- Add captions. Correct the automatic ones by hand.
- Do not show other companies' logos beyond what appears naturally in the tools.

## Claims we may use

Use these words or weaker ones. Nothing stronger.

| Claim | Source |
|---|---|
| "In a 2026 study, when one agent's code used a function another had just changed, 97% of test runs broke after a clean merge. These were tasks built to test exactly this." | [Passes Alone, Fails Together](https://arxiv.org/abs/2609.25396): 105 of 108 runs |
| "Telling the agent about the other change fixed 82% of those runs." | Same paper: 89 of 108 runs |
| "In a study of 2,807 repositories, about one in five replayed merges between overlapping pull requests from the same agent conflicted." | [AI Agent Pull Requests on GitHub](https://arxiv.org/abs/2607.04697) |
| "Atlassian's own guide warns that agents without a coordinator start colliding." | [Atlassian guide](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira) |
| Results of our own trial, with the number of runs | `docs/trial-results.md`, once it exists |

**Do not say:**

- "97% of merges break", or any version without "tasks built to test this". The same study found almost none (1 in 834 runs) in already reviewed pull requests.
- "The first" or "the only". Others work on this problem.
- Any hours or money saved. We have not measured it.
- "Guarantees", "prevents all", or "Atlassian partner".

## Devpost text (draft)

**Name:** Airspace for Jira

**Tagline:** Two branches can merge cleanly and still break each other. Airspace catches that before the code is written.

**Category:** Apps for Software Teams. **Bonus:** Best app with Atlassian MCP.

**Inspiration.** We run several AI agents at once. Git tells us when two of them edit the same line. Nothing tells us when one changes a function that another is busy building on.

**What it does.** Before coding, an agent files a plan in Airspace: what it will change and what it relies on. Airspace answers clear, caution or hold. On a hold, the agents agree on the new shape, a person accepts it in Jira, and both keep working. Before merging, Airspace compares the real code with the agreement.

**How we built it.** Forge, with one `rovo:mcp` module exposing five tools, a Rovo agent, an open `SKILL.md`, UI Kit screens and Forge storage. Verdicts come from fixed, tested rules. No outside servers and no AI keys.

**Challenges.** _Write after the build. Real ones only._

**Accomplishments.** _Real ones only, for example the trial result._

**What we learned.** _Write after the build._

**What's next.** A pull request check, more languages in the scanner, and reading contracts from OpenAPI files.

## Final checks before you press Submit

- [ ] Video is public and plays in a private browser window
- [ ] The installation link works on a site that never had the app
- [ ] Dhruv followed the testing instructions with no help
- [ ] App ID copied from the developer console
- [ ] Team members added on Devpost
- [ ] Judges can open the code (see task 18 in the build plan)
- [ ] No token, email address or private note in the video, screenshots or repository
- [ ] "Experience building with Forge" answered with specific, honest feedback
- [ ] Submitted on Monday. Changes are still allowed until Tuesday 20:00 UTC
