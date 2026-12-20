# Testing instructions for judges

## Before you install: in your browser, about 1 minute

Open the [demo](https://ken-kanike.github.io/Airspace/demo.html). Accept the agreement, try to land code that breaks it, then repair it. It uses the same rules as the app, with simulated code changes. It needs no account.

## Path 1: in Jira only, about 2 minutes

You need a Jira Cloud site where you are an admin.

1. Open the [install link](https://developer.atlassian.com/console/install/eb2f16bb-7b70-4ad4-8b74-440f247c69a1?signature=AYABeHuSnjNWHaJsV%2BeTH2YfqKIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBJxF7Gikt1DCl0Pa9dNch9wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMfMu6x6CYEDtkKEUgIBEIA7xneBgD61AEhUz3NfwudXgIQmL9TwtfpCroM%2Fa7TgZXn5Jcy0WUUov%2FF7dOULrV68Ftz%2FySYWvc2atsEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGrH91%2Fu%2FaoU22M8wDwNME9AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMFatGPvksHCOMbFJyAgEQgDslGGBdlIC3EifmtzyB%2Fb7iutUIvZvmfT8P7k0GZpE%2F2hi%2F6Ta5VHnYOeUVSpfziyAKEH7QqA7yny6dywAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEASrtXzLVDF7FSMnYT0Ix2ecAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy3NwHHarc47YUFaA8CARCAO6V7KqY9g25hFfHW%2B0JjfbMtT3MG4ukW8ks%2FrY7R%2BULFzEUYYPkwtpePzy0qN%2FUbxRDWP0KSayOMG0%2BcAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIiAhyNf6hv6atLDlOGOw1n%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJOQmfIWPF6GZc0QhdKMnVJVhPZ%2Fp4R4ucxgRT3KOmSbs6gMxhHwpWw7umDygrkC8AJckM9ubY6vJg9glYtlOIc%2FB4%3D&product=jira), choose your site and install Airspace.
2. Open any software space. Choose **Airspace** in the row of tabs, or under **More**.
3. Press **Load sample data**. Two sample work items appear:
   - `SAMPLE-14` relies on the function `calculateRefund`.
   - `SAMPLE-12` wants to change that function, so it is on **hold**.
   **Landing order** shows which one can land first. At the bottom, it says who waits for a person.
4. Press **Accept** on the card marked **Agreement needed**. Both become **clear**, because both sides now build against the same new shape. The landing order turns around: `SAMPLE-12` delivers the new shape, so it goes first.
5. Look at **What happened** at the bottom: the whole story, step by step.
6. Optional, if your site has Rovo: press **Load sample data** again, then **Ask Rovo why** under `SAMPLE-12`, **Help me decide** on the card, or **Give me a summary** at the top. You can also open Rovo chat, search for the agent **Airspace Controller**, and ask in your own words. Rovo explains. Only you can accept.

[Everything in Airspace](features.md) explains every button and feature.

Sample data stays inside Airspace. It does not create or change any Jira work item.

## Path 2: with an AI coding agent, about 10 minutes

Using another tool? [Connect Gemini CLI, Antigravity, Cursor, Windsurf or VS Code](more-tools.md), and check a read-only call.

You also need Claude Code or Codex, and two real work items on your site. We call them `ABC-1` and `ABC-2` here.

1. Switch the tools on: Atlassian Administration > Apps > Sites > (your site) > Connected apps > airspace > Details > Tools > **Enable tools**.
2. Connect your agent:

   ```
   claude mcp add --transport http airspace https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
   ```

   In Claude Code, type `/mcp`, choose airspace, and sign in. For Codex:

   ```
   codex mcp add airspace --url https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1
   ```

3. Ask the agent: "Use Airspace to file a plan for ABC-1 in the repository demo/payments. It relies on code:src/calc.ts#total." The verdict is **clear**.
4. Ask: "Use Airspace to file a plan for ABC-2 in the repository demo/payments. It changes code:src/calc.ts#total from total(a: number): number to total(a: number, tax: number): number." The verdict is **hold**, and it names ABC-1.
5. Ask: "Propose that new shape as an agreement." Then open the Airspace page in Jira, choose `demo/payments`, and press **Accept**.
6. Ask: "Check the plan for ABC-2 again." The verdict is now **clear**.
7. Optional, a harmless change: ask the agent to file the plan for ABC-2 in a new repository name, `demo/harmless`, after ABC-1 as in step 3. This time it changes the function to total(a: number, tax?: number): number. The verdict is **caution**, not hold, because old calls keep working.
8. To clean up, open ABC-1 or ABC-2 in Jira, find the **Airspace** panel, and press **Withdraw plan**.
