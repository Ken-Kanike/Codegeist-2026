# Hackathon strategy

## Rule traps that could cost us the prize

1. **Do not submit our app to the Marketplace.** An app submitted for listing [can no longer be shared by installation link](https://developer.atlassian.com/platform/forge/distribute-your-apps/), and the judges require that link. The workaround is a second, unlicensed copy of the app. That is not worth the time for a $1,500 prize.
2. **One grand prize and one bonus prize per submission is the limit.** Aim at a single bonus and do it well. Our target is **Best app with Atlassian MCP**.
3. **Set distribution to "Sharing"**, not "Sharing within organization". Otherwise outside judges cannot install. Installers must be admins of their own site.
4. **Outside access to MCP tools is off by default.** A site admin must turn it on under Atlassian Administration > Apps > Sites > (site) > Connected apps. Our testing instructions must say this, and the app must also be testable without it, through Rovo Chat and our own screens.
5. **A new manifest rule starts during judging.** From January 5, 2027, apps with `rovo:mcp` [must also define `app.rovo` metadata](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/). Judging opens the same day. Add it before submitting.
6. **Stay Jira-only if possible.** Two reported bugs hit MCP apps that use both Jira and Confluence: [tool calls fail with a consent error](https://community.developer.atlassian.com/t/forge-rovo-asuser-tools-always-return-mcp-unauthenticated-user-consent-required-consent-does-not-persist/104088), and [the external endpoint refuses to expose tools](https://community.developer.atlassian.com/t/rovo-mcp-external-endpoint-returns-not-allowed-to-expose-its-tools-when-enable-tools-is-turned-on-while-the-app-is-connected-to-jira-confluence/103670). Workarounds exist, but avoiding the problem is cheaper.
7. **Both team members must be at least the age of majority** where they live (18 in most places) and live in an eligible country. The submission form asks you to confirm this. Check with your teammate today.
8. **Video**: under 5 minutes, public on YouTube (not unlisted), with no copyrighted music or third-party trademarks.
9. **Forge LLM calls cost money** and no credits are provided. We use Rovo for AI and plain rules for decisions.

## How judges score

Five criteria at 20% each: technological implementation, design, potential impact, innovation, and presentation. Ties are broken in that order, so implementation counts most in a tie. The wording to design for is "not just a shallow wrapper or a single hardcoded demo path".

[Last year's first-place winners](https://www.atlassian.com/blog/developer/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition) were Secure Notes for Jira (software), Frank (HR, business) and FleetOps (fleet incidents, industry). Each solves one clear problem for one clear audience. None is a general AI assistant.

## What competitors are building

Devpost shows more than 11,000 registered participants. These are the entries and apps found by searching; the full gallery is not visible, so there will be others.

| Idea | Already being built by | Verdict |
|---|---|---|
| Release readiness gates | [ReleaseGate](https://github.com/khanglvm/releasegate), [ShipGate](https://github.com/oxkirisaki/shipgate-codegeist), [another ShipGate](https://github.com/balax-24/shipgate-codegeist-2026), [Preflight](https://github.com/ZLv69/preflight-jira) | Avoid |
| Spec or decision drift | [Accord](https://github.com/ZNLong2203/Accord-codegeist-2026), [Decision Drift](https://github.com/sunilbittu/decision-drift), [Decision Drift Radar](https://github.com/Blop77/Codegeist), [DecisionPrism](https://github.com/NingMeiWang/decisionprism-atlassian) | Avoid |
| Memory of past team decisions | [Precedent](https://github.com/matttpark26-a11y/precedent-codegeist), [another Precedent](https://github.com/harshkumarsingh12/precedent) | Avoid |
| Proof that an agent's work is done | [DoneGate](https://devpost.com/software/donegate), [Agent Ready](https://marketplace.atlassian.com/apps/1723229974/agent-ready-acceptance-criteria-checks-for-ai-coding-agents) | Avoid |
| Human approval of agent writes | [Agent Probation](https://github.com/Ryugi62/codegeist-agent-probation), [AgentGate](https://marketplace.atlassian.com/apps/588250174) | Avoid |
| Contradicting Confluence pages | [WikiFix](https://marketplace.atlassian.com/apps/2836392116/wikifix-knowledge-base-cleanup-for-confluence), [Evergreen](https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence) and others | Avoid |
| Broken customer promises | [Kept](https://github.com/saisharandomakonda/kept) | One strong rival |
| Precedent for service desk approvals | None found | Open |
| Collisions between parallel agents | **[Chantiers en collision](https://github.com/Tradoooo/chantiers-en-collision)** does it on Forge (found later, see [rivals](06-rivals-and-angle.md)). [AgentSCM](https://www.everydev.ai/tools/agentscm) does it outside Jira. [Context Preflight](https://github.com/bkuertuel/context-preflight) checks if one work item is safe to start, not overlaps between agents | File overlap is taken. Broken contracts are open |

**Lesson:** most entrants read "ship with confidence" literally and built a gate or a drift checker. Judges will see many of those. We should not submit another.

## Plan

> Replaced by the [build plan](../airspace/docs/03-build-plan.md). Kept for reference.

| Date | You | Teammate |
|---|---|---|
| Thu Dec 17 | Pick the problem. Finish setup. Deploy a hello-world MCP app | Create Atlassian account. Read the primer |
| Fri Dec 18 | Core engine, storage, MCP tools | Screen sketches, app name, logo, demo story |
| Sat Dec 19 | Rovo agent, workflow rule, screens wired to real data | Screen styling, empty and error states, sample data text |
| Sun Dec 20 | Fix bugs. Test a fresh install on a second site | Video script, slides, screenshots (3:2 ratio) |
| Mon Dec 21 | Testing instructions, Devpost text. **Submit** | Record and edit video, upload as public |
| Tue Dec 22 | Buffer only. Submissions can be edited until the deadline | Buffer |

If you only have two build days, drop the workflow rule and the Teamwork Graph before anything else.

## Getting noticed by Atlassian

Winning does not guarantee a job, but these actions put the work in front of the right people:

- Post one useful build write-up in the [developer community](https://community.developer.atlassian.com/) with the `codegeist-2026` tag. Atlassian staff reply there: an Atlassian staff member, Adam Moore, personally confirmed one of the MCP bugs above.
- Report any bug we hit with clear steps to reproduce it.
- Keep the code public, with a clean README and tests. A hiring manager can read that.
- Fill in the form's "experience building with Forge" question with specific, honest feedback.
- Apply through the careers page as well, with the project link in the application.
