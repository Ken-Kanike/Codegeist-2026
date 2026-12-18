# Video and submission (Dhruv)

## What you produce

| Item | Detail | Due |
|---|---|---|
| Demo video | Under 5 minutes, aim for 3. **Public** on YouTube, not unlisted | Mon Dec 21 |
| Thumbnail | 1280 x 720, readable when small | Mon Dec 21 |
| 4 to 6 screenshots | 3:2 ratio | Sun Dec 20 |
| Logo | Done: `media/logo.svg` and `media/logo.png` | Done |
| Devpost text | Draft below | Sun Dec 20 |
| Testing instructions | Junaid writes, you follow them on a clean site to prove they work | Sun Dec 20 |

Read the [official rules](https://codegeist2026.devpost.com/rules) and the submission form on Friday. If they disagree with this page, they win. Tell Junaid.

## Video script (about 3 minutes)

| Time | Picture | Words |
|---|---|---|
| 0:00 | Terminal: `npm run proof`, first row | "Two AI agents, working at the same time. Both finish. Both pass their tests. Put their work together, and it is broken." |
| 0:15 | The two files side by side, one name highlighted | "One agent changed a function. The other was building on the old version. Neither knew about the other, and nothing warned them." |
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
| "In a 2026 study, when an agent used a function that was being changed elsewhere, 97% of runs broke after a clean merge. These were tasks built to test exactly this." | [Passes Alone, Fails Together](https://arxiv.org/abs/2609.25396): 105 of 108 runs |
| "Telling the agent about the other change fixed 82% of those runs." | Same paper: 89 of 108 runs |
| "In a study of 2,807 repositories, about one in five replayed merges between overlapping pull requests from the same agent conflicted." | [AI Agent Pull Requests on GitHub](https://arxiv.org/abs/2607.04697) |
| "Atlassian's own guide warns that agents without a coordinator start colliding." | [Atlassian guide](https://www.atlassian.com/software/jira/guides/agentic-engineering/multi-agent-orchestration-jira) |
| Results of our own trial, with the number of runs | [Trial results](trial-results.md) |

**Do not say:**

- "97% of merges break", or any version without "tasks built to test this". The same study found almost none (1 in 834 runs) in already reviewed pull requests.
- "The first" or "the only". Others work on this problem.
- Any hours or money saved. We have not measured it.
- "Guarantees", "prevents all", or "Atlassian partner".

## Devpost text (draft)

**Name:** Airspace for Jira

**Tagline:** Stops AI agents that work at the same time from breaking each other's work.

**Category:** Apps for Software Teams. **Bonus:** Best app with Atlassian MCP.

**Inspiration.** We run several AI agents at once. Each sees only its own task. Nothing tells one agent that another is busy changing the function it depends on.

**What it does.** Before coding, an agent files a plan in Airspace: what it will change and what it relies on. Airspace answers clear, caution or hold. On a hold, the agents agree on the new shape, a person accepts it in Jira, and both keep working. Before merging, Airspace compares the real code with the agreement.

**How we built it.** Forge, with one `rovo:mcp` module exposing five tools, a Rovo agent, an open `SKILL.md`, UI Kit screens and Forge storage. Verdicts come from fixed, tested rules that read signatures and tell a breaking change from a harmless one. Airspace also works out a safe landing order for all plans. A local scanner for TypeScript, JavaScript and Python checks the finished code, checks pull requests, and rehearses merges in a throwaway copy. No outside servers and no AI keys.

**Challenges.** _Draft from what really happened. Update after the trial._

- Our first rules held every signature change, also harmless ones such as a new optional parameter. Now Airspace reads both signatures and holds only what breaks old calls. When it cannot read one, it counts as breaking.
- Real agents found a gap our tests had missed. In 2 of our first 3 runs with Airspace, one agent landed code for the old shape while the new shape was still waiting for a person. Now work cannot land until that is decided. Later, in run `with-9`, both agents landed and the merged tests failed, because the second one never heard about code that had landed a moment earlier. That run is in our results, and the rule that catches it is in the app. In run `with-13` the same thing happened again, and the rule caught it.
- Three runs got stuck after a person had accepted. The agents had built exactly the agreed shape, but our check called it broken, because of one semicolon. The agents told us so in their reports. No test of ours had looked at that.
- Two agents can file at the same instant. Each write is accepted only if nobody else wrote first. Otherwise Airspace judges again.

**Accomplishments.** _Real ones only, for example the trial result._

**What we learned.** _Draft. Update the numbers from the trial results._

- Passing tests and a clean merge say little when agents work apart. In our 7 finished runs without Airspace, every agent passed its own tests, every merge was clean, and the merged tests failed every time. The sample is small and the tasks were designed to clash.
- A promise is worth little without a check. A plan can promise a harmless change and the code can still break it, so Airspace judges the finished code and not the plan.

**What's next.** More languages in the scanner, following path aliases, and reading contracts from OpenAPI files.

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
