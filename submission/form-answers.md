# What we submitted to Devpost

The answers as entered in the Codegeist 2026 form, submitted on December 21, 2026. The pictures and their captions are in this folder, see [captions.md](captions.md).

## 1. Project overview

### Project name

~~~text
Airspace
~~~

### Elevator pitch

~~~text
Stops AI agents that work at the same time from breaking each other's work.
~~~

### Project thumbnail

![Airspace for Jira logo and two parallel paths. Agree before you build.](00-thumbnail.png)

## 2. Project details

### About the project

~~~text
## Inspiration

Imagine asking one coding agent to add partial refunds and another to build a monthly refund report. The first agent changes how the refund function works. The second writes the report using the old version. Both agents pass their own tests. Git merges the two files cleanly. Then the report breaks.

We run several coding agents at once, and we wanted to know about that conflict while we could still change the plan. That is why we built Airspace for Jira.

## What it does

Before writing code, each agent files a plan against a Jira work item. The plan says what the agent expects to change and what it relies on. Airspace compares those plans and returns a verdict of **clear**, **caution** or **hold**.

In the refund example, the report passes the amount as a number, but the proposed version of `calculateRefund` takes a `RefundOptions` object instead. Airspace shows the two versions side by side and identifies the work items affected.

A person can accept or reject the proposed agreement in Jira. If they accept, Airspace checks both plans again and shows which change needs to land first. Before the work lands, it compares the scanned changes with the agreement. If the code differs, Jira shows what was promised and what changed.

## Try it yourself

[Open the browser demo](https://ken-kanike.github.io/Airspace/demo.html) to accept an agreement, try a change that breaks it and repair the mismatch. The demo uses the same rules as the app with simulated changes.

In Jira, choose **Load sample data** to try the refund example. The project page shows the plans, their landing order and a history of decisions. Open a work item to see its verdict and next step.

## How we built it

We built Airspace on Atlassian Forge using UI Kit and Forge storage. The same rules check plans filed through Jira and Atlassian MCP. They compare signatures to decide whether existing callers can still use a function.

Coding agents use five tools through Atlassian MCP: `file-plan`, `check-plan`, `list-plans`, `propose-agreement` and `finish-plan`. A local scanner for TypeScript, JavaScript and Python checks code changes, examines pull requests and rehearses merges in a temporary copy.

Our Rovo agent, Airspace Controller, explains why work is on hold, compares the choices on an agreement and summarizes work in progress. It can propose a change. A person decides whether to accept it.

[Explore the features and controls](https://github.com/Ken-Kanike/Airspace/blob/main/docs/features.md).

## Challenges we ran into

Our early rules put every signature change on hold. Adding an optional parameter could stop work even when existing calls still worked. We changed the rules to check whether the old calls would actually break.

Testing with real agents exposed a timing problem. In run `with-9`, both agents landed their work, but one had missed a change that had just landed. The merged tests failed. We updated the rule, and it caught the same situation in run `with-13`.

We also lost three runs to a semicolon. The agents had implemented the agreed type, but our comparison treated the punctuation as a meaningful difference. Their reports helped us find a case our tests had missed.

## Accomplishments that we're proud of

We ran real Claude Code sessions in separate copies of the code. Without Airspace, **0 of 7 completed runs** passed all tests after merging. With Airspace, **7 of 8 completed runs** passed.

These were deliberately conflicting tasks in a small trial. Seven more runs with Airspace did not finish, including three affected by our own mistake. We included the [trial results](https://github.com/Ken-Kanike/Airspace/blob/main/docs/trial-results.md) so readers can see what happened.

One run showed the workflow we hoped for. The landing check caught a mismatch, the agent read the reason, corrected its code and landed the change.

## What we learned

A clean merge tells us Git could combine the edits. It cannot tell us whether the new refund function still works with the report. We learned to check that dependency twice, when the agents make their plans and when they have real code to compare.

## What's next for Airspace

We want agents to exchange a proposal and a counter-proposal before asking a person to decide. We also want to warn developers as soon as code moves away from a plan, support more languages, follow path aliases and read API contracts from OpenAPI files.
~~~

### Built with

~~~text
Atlassian Forge, Jira, Atlassian Rovo, Atlassian MCP, Forge UI Kit, Forge Storage, TypeScript, JavaScript, React, Node.js, Git, GitHub Actions
~~~

### Try it out | Website

~~~text
https://ken-kanike.github.io/Airspace/
~~~

### Try it out | Interactive demo

~~~text
https://ken-kanike.github.io/Airspace/demo.html
~~~

### Try it out | Public repository

~~~text
https://github.com/Ken-Kanike/Airspace
~~~

### Try it out | Testing instructions

~~~text
https://github.com/Ken-Kanike/Airspace/blob/main/docs/07-judge-instructions.md
~~~

## 3. Project media

The 14 pictures `01` to `14` in this folder, in this order. Their captions are in [captions.md](captions.md).

### Demo video URL

~~~text
https://youtu.be/gtmeWq_wriE
~~~

## 4. Additional information for judges and organizers

### Submitter Type

~~~text
Team
~~~

### Submitter Country of Residence

~~~text
India
~~~

### If you or any team members reside in Canada, please indicate the province below.

~~~text
N/A
~~~

### Organization Name

~~~text
N/A
~~~

### What date did you start this project?

~~~text
December 17, 2026
~~~

### Is your project new, or did it exist before October 27, 2026?

~~~text
New
~~~

### If it existed before, explain what already existed and what you built or changed during the submission period.

Left empty: the project is new.

### Provide a URL to an installation link for the judges and review team to test your application.

~~~text
https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHgWO6ZZNLn9qCD43eudCMgAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBkQzHxVPulGxjbUVUyttnKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDA7mRZNqriBDOoyGvwIBEIA7henfLazPd0eBHzxAQdm%2B38NCDmrIkYXhzus2HF8YNQybQblgySuPgTKc56kEjRYT0NNF9tpHmsFlWfoAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgF0OTBU52Lk3EKw2O2HhsBAAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMv4jD%2FHdKGTBFyUaSAgEQgDs3tb%2FyaLntzP8Zv74mOcv9zzv7XcmhapG26Hg5PolW1O6SgVmOtWk21MScffAsdKGBm8V8T6UCcQyJ3QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXnq95lz1ATV59iGC%2B1A8woAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyzD8r%2FPOFCBRAMOE4CARCAOy8u7632m4%2FPUcdHO%2BEDEmk3cnh9WMQ%2BXXsUO0MzOZhxlKiQ34UHfl9DIjUT1TrklOJw8TqGhXF0WYX9AgAAAAAMAAAQAAAAAAAAAAAAAAAAAN%2FU8DZeKn3p9p5OT6EKgvP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLUQrchUgsubw8Fl3aeZgxCBmqEeZNG38GmOlV2FjmyxEIKALaBLXS8hKt%2FnM1SNMwmOsWohf0FkuywCMQnIoAArQw%3D&product=jira
~~~

### Testing instructions or credentials the judges need to test your project, if any.

~~~text
You can try the main idea without an account at https://ken-kanike.github.io/Airspace/demo.html

To test the live app, use a Jira Cloud site where you are an admin.

1. Open the installation link above, select your site and install Airspace for Jira.
2. Open a software space and choose Airspace from the tabs or the More menu.
3. Click Load sample data. SAMPLE-12 should be on hold because it changes calculateRefund, which SAMPLE-14 relies on. SAMPLE-14 should appear first in Landing order.
4. Click Accept. Both plans should turn clear, and SAMPLE-12 should move ahead of SAMPLE-14. Open What happened to review the decision.
5. Reload the sample and click Reject. SAMPLE-12 should stay on hold.
6. If your site has Rovo, try Ask Rovo why. Reload the sample to try Help me decide before making a decision. Give me a summary provides an overview of the repository.

The sample stays inside Airspace and creates no Jira work items. You do not need a coding agent for this walkthrough.

For detailed setup and optional MCP testing with a coding agent, follow https://github.com/Ken-Kanike/Airspace/blob/main/docs/07-judge-instructions.md
~~~

### App ID located in the Developer Console

~~~text
eb2f16bb-7b70-4ad4-8b74-440f247c69a1
~~~

### Explain how your project meets the main technology requirement.

~~~text
We built Airspace on Atlassian Forge and integrated it with Jira, Rovo and Atlassian MCP.

In Jira, Forge UI Kit gives the team a project page to compare plans and a panel on each work item to see what to do next. Forge storage keeps the plans, agreements and decision history.

Coding agents use five tools exposed through a Forge rovo:mcp module to file plans, check dependencies, list active work, propose agreements and report completed changes. Airspace applies the same fixed rules to determine verdicts.

Our Rovo agent, Airspace Controller, explains a hold and helps people compare the proposed change with the existing contract. The person reviewing the agreement makes the decision in Jira.
~~~

### Which Category are you submitting your project into?

~~~text
Apps for Software Teams
~~~

### Please explain why you chose the above track.

~~~text
We chose Apps for Software Teams because the problem shows up in everyday development. A developer changing a refund function and a teammate building a report can both see green tests on their own branches. They may discover the mismatch only after merging.

Airspace brings that conversation into the Jira work items they already use. The team can see who depends on the function, agree on how it should change and decide which work needs to land first. The landing check then gives them a way to verify that the code matches their decision.
~~~

### Which Bonus Prize are you submitting your project into?

~~~text
Best app with Atlassian MCP
~~~

### Best Marketplace published app Bonus Prize URL

Left empty: we entered the Atlassian MCP bonus prize.

### Please tell us about your experience building with Forge. What worked well, what did you struggle with, and what would you improve?

~~~text
The part we liked most was being able to put a decision right where the team was already working. With Forge UI Kit, we could show a developer the next step on a Jira work item and give the reviewer a wider view of the same plans on the project page.

One issue that took us time to understand was authentication on Windows. The Forge CLI lost its login when we ran it through Git Bash. Switching to PowerShell resolved it for us.

We also learned a lot from asking Rovo a simple question about work in progress. When we left out the repository name, it guessed one and told us nothing was happening. We changed the action to return the work the user could see across repositories in one response. That gave Rovo the context it needed.

We would love a single diagnostic view showing which site and environment are connected, whether the user is signed in and which MCP tools are available. That would have helped us narrow down setup issues much faster.
~~~

### Which AI tools have you leveraged while working on this project?

~~~text
We used OpenAI Codex and Claude Code during development and testing. We also ran Claude Code sessions in separate copies of the repository to study how agents handled conflicting changes. We used Atlassian Rovo to build and test Airspace Controller, which explains holds and summarizes work in progress.
~~~

### How much did this hackathon help you develop new skills or knowledge?

Chosen in the form.

### How likely are you to use Forge and/or Atlassian products again, at work or in your personal projects?

Chosen in the form.

## 5. Eligibility

### Are you and all teammates at least the age of majority required by the form?

Confirmed by both team members.

### Are all teammates from eligible jurisdictions?

Confirmed by both team members.

### Can all teammates confirm they are not employees, representatives or agents of the listed promotion entities, including their affiliates?

Confirmed by both team members.
