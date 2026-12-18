import React from 'react';
import { Code, CodeBlock, Heading, Link, Stack, Text } from '@forge/react';

const server = 'https://mcp.atlassian.com/forge/eb2f16bb-7b70-4ad4-8b74-440f247c69a1';
const repository = 'https://github.com/Ken-Kanike/Airspace';
const instructions =
  'Before you edit code for a Jira work item, file a plan with the Airspace file-plan tool: ' +
  'the files, the functions, APIs or tables you will change, and the ones you rely on. ' +
  'On hold, do not touch that code. Use propose-agreement and ask a person to accept it in Jira. ' +
  'Before merging, call finish-plan.';

export function ConnectAgent() {
  return (
    <Stack grow="fill" space="space.300">
      <Stack space="space.100">
        <Heading as="h3">Step 1. Switch the tools on (once, by a site admin)</Heading>
        <Text>
          In Atlassian Administration, open Apps &gt; Sites &gt; your site &gt; Connected apps &gt; airspace.
          Under Details &gt; Tools, choose Enable tools.
        </Text>
      </Stack>
      <Stack space="space.150">
        <Heading as="h3">Step 2. Connect your coding agent</Heading>
        <Text>Claude Code. Run this, then type <Code>/mcp</Code> in Claude Code, choose airspace and sign in:</Text>
        <CodeBlock
          language="shell"
          text={`claude mcp add --transport http airspace ${server}`}
          showLineNumbers={false}
          shouldWrapLongLines
        />
        <Text>Codex. Run this, then sign in when the browser opens:</Text>
        <CodeBlock
          language="shell"
          text={`codex mcp add airspace --url ${server}`}
          showLineNumbers={false}
          shouldWrapLongLines
        />
        <Text>Cursor (we have not tested this one). Add this to <Code>.cursor/mcp.json</Code>:</Text>
        <CodeBlock
          language="json"
          text={`{ "mcpServers": { "airspace": { "url": "${server}" } } }`}
          showLineNumbers={false}
          shouldWrapLongLines
        />
      </Stack>
      <Stack space="space.100">
        <Heading as="h3">Step 3. Tell your agent when to use it</Heading>
        <Text>Add this to <Code>CLAUDE.md</Code> or <Code>AGENTS.md</Code> in your repository:</Text>
        <CodeBlock language="text" text={instructions} showLineNumbers={false} shouldWrapLongLines />
      </Stack>
      <Stack space="space.100">
        <Heading as="h3">Step 4. Install the scanner</Heading>
        <Text>
          It reads your code on your own machine, so Airspace can compare the finished code with the plan. It needs Node.js 22.18 or later:
        </Text>
        <CodeBlock
          language="shell"
          text={`npm install -g ${repository}/releases/latest/download/airspace-scanner.tgz`}
          showLineNumbers={false}
          shouldWrapLongLines
        />
        <Text>
          The code of Airspace, help and the pull request check are on <Link href={repository} openNewTab>GitHub</Link>.
        </Text>
      </Stack>
    </Stack>
  );
}
