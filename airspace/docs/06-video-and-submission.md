# Video and submission

Claude prepares everything on this page. Dhruv posts it. Junaid approves it first.

## What we hand over

| Item | Where | State |
|---|---|---|
| Demo video, with captions | [First overview](../../video/airspace-demo-draft.mp4). `python video/make.py --voice edge` makes the final one | Made last, when Junaid says so |
| Caption file | [Captions](../../video/airspace-demo-draft.srt) | Made together with the video |
| Thumbnail 1280 x 720 and screenshots 3:2 | `airspace/media/` | Ready |
| Logo | `airspace/media/logo.png` | Ready |
| Devpost text | Below | Ready, video link missing |
| Testing instructions | [For judges](07-judge-instructions.md) | Ready |

The [official rules](https://codegeist2026.devpost.com/rules) win over this page.

## What Dhruv does

1. Upload the video to YouTube as **Public**, not unlisted. Upload the caption file too. Use the thumbnail.
2. Fill in Devpost with the text below. Add the screenshots, the video link, the install link, the repository link and the app ID.
3. Add both team members. Open the video and all links in a private browser window.
4. Submit on Monday, December 21. Changes are allowed until Tuesday, 20:00 UTC.

## How the video is made

The words are in `video/script.json`. The pictures come from real material only:

| Part | Source |
|---|---|
| Agents side by side, without Airspace | The log of run `without-8` |
| Agents side by side, with Airspace | The log of run `with-14`, marked as a replay |
| Git history and test results | `git log` and `npm test` in the merged code of these two runs |
| Three agents | Screenshots of the replay of run `with-7` in the terminal |
| Jira | Screenshots of the live site, taken by Junaid during the final test on December 20 |
| Rovo | Screenshots of the live site: two from run `with-14`, three with sample data on December 20 |
| Pull request check | Screenshot of the real run on GitHub, for a break we made on purpose |

`node video/data.mjs <folder of runs>` reads the runs again. `python video/make.py --stills` makes one picture for each sentence, to check it quickly.

Rules: never stage a result, say when it is a replay, show no email address, token or private tab, and use only the claims below.

## Links for Devpost

| What | Link |
|---|---|
| Code | https://github.com/Ken-Kanike/Airspace |
| Website | https://ken-kanike.github.io/Airspace/ |
| Testing instructions | https://github.com/Ken-Kanike/Airspace/blob/main/docs/07-judge-instructions.md |
| Demo in the browser | https://ken-kanike.github.io/Airspace/demo.html |
| App ID | `eb2f16bb-7b70-4ad4-8b74-440f247c69a1` |
| Install link | [Install Airspace](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHuSnjNWHaJsV%2BeTH2YfqKIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBJxF7Gikt1DCl0Pa9dNch9wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMfMu6x6CYEDtkKEUgIBEIA7xneBgD61AEhUz3NfwudXgIQmL9TwtfpCroM%2Fa7TgZXn5Jcy0WUUov%2FF7dOULrV68Ftz%2FySYWvc2atsEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGrH91%2Fu%2FaoU22M8wDwNME9AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMFatGPvksHCOMbFJyAgEQgDslGGBdlIC3EifmtzyB%2Fb7iutUIvZvmfT8P7k0GZpE%2F2hi%2F6Ta5VHnYOeUVSpfziyAKEH7QqA7yny6dywAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEASrtXzLVDF7FSMnYT0Ix2ecAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy3NwHHarc47YUFaA8CARCAO6V7KqY9g25hFfHW%2B0JjfbMtT3MG4ukW8ks%2FrY7R%2BULFzEUYYPkwtpePzy0qN%2FUbxRDWP0KSayOMG0%2BcAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIiAhyNf6hv6atLDlOGOw1n%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJOQmfIWPF6GZc0QhdKMnVJVhPZ%2Fp4R4ucxgRT3KOmSbs6gMxhHwpWw7umDygrkC8AJckM9ubY6vJg9glYtlOIc%2FB4%3D&product=jira) |
| Video | Missing. Comes from YouTube |

The install link went public on December 20, on the website and in the public README (Junaid). `tools/publish.mjs` lets through this one link only.

**Pictures for the gallery**, in this order: `2-hold-in-jira`, `7-three-agents`, `3-accepted`, `8-refused-in-jira`, `rovo-board`, `rovo-decide`, `rovo-refuse`, `1-without-airspace`, `5-results`, `6-pull-request-check`, `demo-desktop`.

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

**What it does.** Before coding, an agent files a plan in Airspace: what it will change and what it relies on. Airspace answers clear, caution or hold. On a hold, the agents agree on the new shape, a person accepts it in Jira, and both keep working. Before merging, Airspace compares the real code with the agreement. If they differ, the work does not land, and Jira shows both shapes side by side.

**In Jira.** The Airspace page shows every plan with its verdict, a safe landing order, and the history step by step. People accept or reject a new shape there. **Load sample data** shows a hold without any AI tool. A panel on each work item shows its verdict and the next step, and lets a person withdraw a plan whose agent has given up.

**With Rovo.** The app brings its own Rovo agent, Airspace Controller. Three buttons open it with the question already asked: **Ask Rovo why** explains a hold, **Help me decide** compares both choices, and **Give me a summary** covers the repository. You can also ask in your own words. It explains and can propose a new shape. It cannot accept, reject or change a verdict.

**With coding agents.** Five tools work through Atlassian's MCP server: `file-plan`, `check-plan`, `list-plans`, `propose-agreement` and `finish-plan`. No tool can accept an agreement.

**On your machine.** A scanner maps code, shows what a branch changed, checks who still relies on it, and rehearses merges in a throwaway copy. It also runs on every pull request.

The [full list](https://github.com/Ken-Kanike/Airspace/blob/main/docs/features.md) explains every feature and every button.

Anyone can try the main idea [in the browser](https://ken-kanike.github.io/Airspace/demo.html), without Jira: accept an agreement, land code that breaks it, and repair it. The demo runs the same rules as the app, with simulated code changes.

**How we built it.** Forge, with one `rovo:mcp` module exposing five tools, a Rovo agent, an open `SKILL.md`, UI Kit screens and Forge storage. Verdicts come from fixed, tested rules that read signatures and tell a breaking change from a harmless one. Airspace also works out a safe landing order for all plans. A local scanner for TypeScript, JavaScript and Python checks the finished code, checks pull requests, and rehearses merges in a throwaway copy. No outside servers and no AI keys.

**Challenges.**

- Our first rules held every signature change, also harmless ones such as a new optional parameter. Now Airspace reads both signatures and holds only what breaks old calls. When it cannot read one, it counts as breaking.
- Real agents found a gap our tests had missed. In 2 of our first 3 runs with Airspace, one agent landed code for the old shape while the new shape was still waiting for a person. Now work cannot land until that is decided. Later, in run `with-9`, both agents landed and the merged tests failed, because the second one never heard about code that had landed a moment earlier. That run is in our results, and the rule that catches it is in the app. In run `with-13` the same thing happened again, and the rule caught it.
- Three runs got stuck after a person had accepted. The agents had built exactly the agreed shape, but our check called it broken, because of one semicolon. The agents told us so in their reports. No test of ours had looked at that.
- We asked our Rovo agent "What is in progress in our repository?" It made up repository names and answered "nothing". Now it gets all work in progress in one answer, with the reasons. Asked again in Rovo chat, it named the real repositories and work items.
- Two agents can file at the same instant. Each write is accepted only if nobody else wrote first. Otherwise Airspace judges again.

**Accomplishments.** We tested with real Claude Code sessions, each in its own copy of the code. Without Airspace, 0 of 7 finished runs passed all tests after the merge. With Airspace, 7 of 8 did. The sample is small and the tasks were designed to clash, so this is not a general rate. Seven more runs with Airspace did not finish, three of them because of our own mistake, which we fixed. Every run is in the repository, also the bad ones.

In one of these runs the landing check refused the first try, because the code did not match the agreed shape. The agent read the reason, repaired the code and landed.

**What we learned.**

- Passing tests and a clean merge say little when agents work apart. In our 7 finished runs without Airspace, every agent passed its own tests, every merge was clean, and the merged tests failed every time. The sample is small and the tasks were designed to clash.
- A promise is worth little without a check. A plan can promise a harmless change and the code can still break it, so Airspace judges the finished code and not the plan.

**What's next.** Letting agents settle more between themselves: the other agent answers a proposal with "agree" or a counter-proposal, for a few rounds at most, and a person still accepts. A warning as soon as code leaves the plan. More languages in the scanner, following path aliases, and reading contracts from OpenAPI files.

## Final checks before you press Submit

- [ ] Video is public and plays in a private browser window
- [ ] The installation link works on a site that never had the app
- [ ] The testing instructions work from start to end with the production version
- [ ] App ID copied from the developer console
- [ ] Team members added on Devpost
- [ ] Judges can open the public repository
- [ ] No token, email address or private note in the video, screenshots or repository
- [ ] "Experience building with Forge" answered with specific, honest feedback
- [ ] Submitted on Monday. Changes are still allowed until Tuesday 20:00 UTC
