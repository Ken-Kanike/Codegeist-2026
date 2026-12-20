# Junaid: what is left for you

State: December 20, 2026. The app, the website, the public repository and the documents are finished. The video and the submission come last. Background is in [the plan](PLAN.md#what-is-left) and the [complete documentation](DOCUMENTATION.md).

**Fixed date:** submissions close on Tuesday, December 22, 2026, 20:00 UTC. We submit on Monday, December 21.

## Your tasks, in this order

| # | What | Who | Time |
|---|---|---|---|
| 1 | ~~Rovo, once more~~ **Done on December 20.** All answers in Rovo chat were right ([record](airspace/docs/05-testing.md#the-rovo-agent)) | You | |
| 2 | **Test the install link on a site that never had Airspace.** [Part 3 of Dhruv's guide](DHRUV.md#part-3-test-it-in-jira-as-a-judge). **Nobody has installed the production version yet. Do not submit before this works.** Dhruv does it at the start of the submission, so leave time for a fix | Dhruv | 20 min |
| 3 | Upload the app picture: [developer console](https://developer.atlassian.com/console/myapps/) > airspace > Settings, file [logo.png](airspace/media/logo.png). Without it, the install page shows a plain orange "A" | You | 1 min |
| 4 | Read the [contest rules](https://codegeist2026.devpost.com/rules) once more: how long the video may be, and who must be on the team | You | 10 min |
| 5 | Tell Claude to make the final video. Watch it, and say yes or what to change | You | 5 min |
| 6 | Upload the video to YouTube as **Public**, with captions and [thumbnail](airspace/media/thumbnail.png) | Dhruv | 10 min |
| 7 | Fill in Devpost with the [prepared text, links and pictures](airspace/docs/06-video-and-submission.md). Add both team members | Both | 30 min |
| 8 | Open every link in a private browser window, then **submit** | Both, on Monday | 10 min |

**Good to have, not needed:** the [check with two people and a hidden work item](DHRUV.md#two-checks-that-need-you-as-the-second-person).

## Decided

| Question | Answer |
|---|---|
| Permission `report:personal-data`, and production release | Yes, December 20 |
| Install link on the website and in the public README | Yes, December 20 |
| Microsoft voice for the video | Yes, December 20. Only the spoken text in [script.json](video/script.json) is sent |
| Full run with Claude Code and Codex together | No, not possible before the end. Decided December 20 |
| Who tests the judges' path | Dhruv, on their own site. If that fails, Claude uninstalls the development version from `one-atlas-fiju`, which removes the test plans stored in it, and you install from the link |
