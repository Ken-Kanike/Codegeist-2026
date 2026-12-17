# Rivals, and how Airspace is different

Checked on December 17, 2026, by reading public repositories. The Devpost gallery could not be read automatically, so there may be others.

**Correction.** Our first research said nobody had built this problem. That was wrong.

## Direct rival: Chantiers en collision

Codegeist 2026, same category, aiming at the same MCP bonus.

- Live demo: https://tradoooo.github.io/chantiers-en-collision/
- Video: https://tradoooo.github.io/chantiers-en-collision/assets/demo.mp4
- Code: https://github.com/Tradoooo/chantiers-en-collision
- Sample repository: https://github.com/Tradoooo/billing-demo
- Accounts: https://github.com/Tradoooo (organisation), https://github.com/BaptisteFaisy (only listed contributor). Last public push: November 14, 2026.

**What they do well.** File overlaps before coding, in six degrees. 16 MCP tools. Hooks that see every file an agent edits. Predicted file lists. Plans for running tickets in safe waves. Reservations and notices. A browser demo that needs no install, and a list of live proofs.

**What they do not do.** They compare file paths. Their spec lists the case where "one changes what another uses, with no shared file" as degree D5, marked for after the hackathon (requirement CC-26). In their code, `src/core/degrees.ts` never produces it. They also do not check finished code against an agreement.

**Watch out.** They could add it. Look at their repository again on Sunday.

## Nearby

| Project | What it does | Difference |
|---|---|---|
| [Blast Radius](https://github.com/venkatarohithpesala/blast-radius) ([video](https://youtu.be/W-1lKN9PBps)), Codegeist | Finds breaking OpenAPI changes in a Bitbucket pull request and asks affected teams to acknowledge | Closest in idea. Works once code exists, for API files only, between teams that registered. We start before code, cover functions, types and tables, and work between agents |
| [Lanemate](https://github.com/lxcky77/Lanemate), Codegeist | Warns when two Bitbucket pull requests touch the same file or ticket | Files only, after code exists |
| [Clearance](https://github.com/MaharMuavia/clearance), Codegeist | Approves or refuses what agents write to Jira | Different problem. Similar flight wording |
| [ShipGuard Context](https://github.com/N-Tien-L/shipguard-context), Codegeist | Readiness score for a work item | Different problem |
| [Contrail](https://github.com/mikey92/contrail) | A separate git platform, "air traffic control for coding agents", with clearance per file or function | Not in Jira. You must move your code to it |
| [Switchman](https://dev.to/switchmandev/what-is-agentic-drift-and-why-its-the-silent-killer-of-parallel-ai-coding-sessions-5eeb) | Command line tool that checks for interface mismatches after sessions end | After the work, on one machine |

## Our angle

> Others warn that two agents are in the same file. Airspace catches the break when they are not, gets both to agree, and checks the promise was kept.

| | File overlap tools | Pull request checks | Airspace |
|---|---|---|---|
| Before code is written | Yes | No | **Yes** |
| Sees a break with no shared file | No | Some, for APIs | **Yes** |
| Lets both sides continue | Wait or split | Wait | **Yes, on an agreed shape** |
| Checks the finished code | No | Yes | **Yes** |

## How we win

Not on number of features. They have more, and a month's lead.

1. **One sharp story.** Git says clean, the code is broken. Everyone understands it in 15 seconds.
2. **Proof anyone can run.** `npm run proof` uses real git.
3. **Two vendors on screen.** Claude Code and Codex, agreeing through Jira.
4. **Better screens.** Clear to someone who has never used the app.
5. **Honesty.** We publish every trial run and say what we cannot do.

## The name

"Airspace" was chosen on December 17. Contrail also uses flight wording, and we have not done a legal trademark check. Always write "Airspace for Jira" in titles, and avoid "air traffic control for agents", which is Contrail's line. Our line is "Agree before you build".
