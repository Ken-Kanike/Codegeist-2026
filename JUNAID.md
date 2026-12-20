# Junaid: pending tasks

**The order of work is now in [the plan](PLAN.md#what-is-left), changed on December 20, 2026.** This page keeps the background of the open decisions.

> **Remember:** put the install link on the website and into the public README 12 to 24 hours before we submit. That is between Sunday evening, December 20, and Monday, December 21.

**Fixed date:** submissions close on Tuesday, December 22, 2026, 20:00 UTC. We submit on Monday, December 21.

## Before we submit

| # | What | Who | Waits for |
|---|---|---|---|
| 1 | Build what is still missing | You choose, Claude builds | Your list |
| 2 | Fix the account ID report, which Atlassian refuses, and release it | Claude | [Decision A](#a-permission-and-release) |
| 3 | Test the judges' path with the install link | Dhruv, on his site | Dhruv ([B](#b-who-tests-the-judges-path)) |
| 4 | Release the finished app to production, and update the public repository | Claude | 1, 2 and your yes |
| 5 | Take new pictures if the screens changed, then make the final video | Claude | 4 and [decision C](#c-voice-of-the-video) |
| 6 | Read the contest rules once more: how long the video may be, and whether the code must be public | You | Nothing |
| 7 | Upload the app picture | You, 1 minute | Nothing |
| 8 | Read Dhruv's report and competitor notes. Choose what to fix or build, and merge his branches | You and Claude | Dhruv |
| 9 | Look at the closest rival once more, on Sunday | Claude | Nothing |
| 10 | **Put the install link on the website and into the public README**, 12 to 24 hours before we submit. Decided on December 18: that late, nobody can copy the app | Claude | 3 and 4 |
| 11 | Upload the video and fill in Devpost | Dhruv and you | 5 |
| 12 | Submit | Both | 10 and 11, on Monday |

**For task 7:** the install page shows a plain orange "A". In the [developer console](https://developer.atlassian.com/console/myapps/), open airspace > Settings, and upload [logo.png](airspace/media/logo.png) as the app picture.

## Decisions only you can make

All three are decided. A and C got a yes on December 20: the permission, the release after everything else is finished, and the better voice.

### A. Permission and release

**Question:** may Airspace get the permission `report:personal-data`, and may that version go to production?

- **Why:** the app stores Atlassian account IDs, and we answered "Yes" to personal data in the console. An app that stores them has to report them to Atlassian regularly. The weekly report is built, but Atlassian answered it with error 401 on the development version. The missing permission is the likely reason, not a proven one.
- **If yes:** Claude adds it, tests it on your site, and then releases it. Your site has to accept the new permission.
- **If no:** the report does not work, and we need another way to keep that answer honest.

### B. Who tests the judges' path

The install link refuses a site that already has any version of Airspace.

- **Decided on December 18:** Dhruv tests it on his own site. The link is in part 3 of [his guide](DHRUV.md), and nothing changes on yours.
- **Only if that fails:** Claude uninstalls the development version from `one-atlas-fiju`. This removes the test plans stored in it. Your Jira work items stay. Then you install from the link.

### C. Voice of the video

**Question:** may Claude send the spoken text of the video to Microsoft's online voice service?

- **If yes:** the video gets a more natural voice. Only the text in [script.json](video/script.json) is sent.
- **If no:** the voice built into Windows stays, and nothing leaves your computer.

## Where things stand

| | State |
|---|---|
| Production version | 2.0.0, released. Not installed on any site |
| Development version | 2.11.0, on your site |
| Account ID report | Only in the development version, and not working yet |
| Public repository, website, scanner download | Live and checked |
| Video | [First overview](video/airspace-demo-draft.mp4), 2:11, with [captions](video/airspace-demo-draft.srt). Not the final one |
| Dhruv | Has a [guide](DHRUV.md), and answers in his [report](DHRUV-REPORT.md) |

Everything we have built is described in the [complete documentation](DOCUMENTATION.md). Ideas for after the contest are in the [plan](PLAN.md#what-is-left).
