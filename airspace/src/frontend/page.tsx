import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  Code,
  DynamicTable,
  EmptyState,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Text,
  xcss,
} from '@forge/react';
import { BoardView, LOZENGE, call } from './shared';

const summaryCardStyles = xcss({
  flexGrow: 1,
  width: '10rem',
  borderRadius: 'radius.small',
});

/**
 * Starter version: correct data and working buttons, plain layout.
 * docs/04-frontend-guide.md describes the finished design.
 */
const App = () => {
  const [repos, setRepos] = useState<string[]>();
  const [repo, setRepo] = useState<string>();
  const [board, setBoard] = useState<BoardView>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const run = useCallback(async (work: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Airspace did not answer. Reload the page to try again.');
    } finally {
      setBusy(false);
    }
  }, []);

  const show = useCallback(async (name: string) => {
    setBoard(await call<BoardView>('getBoard', { repo: name }));
    setRepo(name);
  }, []);

  useEffect(() => {
    void run(async () => {
      const result = await call<string[]>('listRepos');
      setRepos(result);
      if (result[0]) await show(result[0]);
    });
  }, [run, show]);

  const loadSample = () =>
    run(async () => {
      const result = await call<BoardView>('loadSample');
      setRepos((old) => [...new Set([...(old ?? []), result.repo])]);
      setRepo(result.repo);
      setBoard(result);
    });

  const decide = (id: string, accept: boolean) =>
    run(async () => {
      await call('decideAgreement', { repo, id, accept });
      if (repo) await show(repo);
    });

  if (!repos && !error) return <Spinner label="Loading Airspace" />;

  const proposed = board?.agreements.filter((a) => a.status === 'proposed') ?? [];
  const activePlans = board?.plans.filter((p) => p.status === 'active') ?? [];
  const summary = [
    { label: 'In progress', count: activePlans.length },
    { label: 'On hold', count: activePlans.filter((p) => p.verdict === 'hold').length },
    { label: 'Agreements needed', count: proposed.length },
  ];

  return (
    <Stack space="space.300">
      {error && (
        <SectionMessage appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}
      {!board && (
        <EmptyState
          header="No work in progress yet"
          description="Connect an AI coding tool, or load sample data to see how Airspace works."
        />
      )}
      {repos && repos.length > 1 && (
        <Select
          options={repos.map((r) => ({ label: r, value: r }))}
          value={repo ? { label: repo, value: repo } : undefined}
          onChange={(option: { value: string }) => void run(() => show(option.value))}
        />
      )}
      {board && (
        <Inline space="space.200" shouldWrap alignBlock="stretch">
          {summary.map(({ label, count }) => (
            <Box key={label} backgroundColor="elevation.surface.sunken" padding="space.200" xcss={summaryCardStyles}>
              <Stack space="space.050">
                <Heading as="div" size="xlarge">{String(count)}</Heading>
                <Text color="color.text.subtle">{label}</Text>
              </Stack>
            </Box>
          ))}
        </Inline>
      )}
      {proposed.map((a) => (
        <SectionMessage key={a.id} appearance="warning" title={`Agreement needed: ${a.parties.join(' and ')}`}>
          <Text>
            New shape: <Code>{a.shape}</Code>
          </Text>
          {a.note && <Text>{a.note}</Text>}
          <ButtonGroup>
            <Button appearance="primary" isDisabled={busy} onClick={() => void decide(a.id, true)}>
              Accept
            </Button>
            <Button isDisabled={busy} onClick={() => void decide(a.id, false)}>
              Reject
            </Button>
          </ButtonGroup>
        </SectionMessage>
      ))}
      {board && (
        <Stack space="space.100">
          <Heading as="h3">{`Work in progress in ${board.repo}`}</Heading>
          <DynamicTable
            head={{
              cells: ['Work item', 'Verdict', 'Changes', 'Relies on'].map((c) => ({ key: c, content: c })),
            }}
            rows={board.plans.map((p) => ({
              key: p.workItem,
              cells: [
                { key: 'item', content: <Text>{`${p.workItem} ${p.summary}`}</Text> },
                {
                  key: 'verdict',
                  content: (
                    <Lozenge appearance={p.status === 'landed' ? 'default' : LOZENGE[p.verdict]}>
                      {p.status === 'landed' ? 'landed' : p.verdict}
                    </Lozenge>
                  ),
                },
                { key: 'changes', content: <Text>{p.changes.map((c) => c.contract).join(', ') || 'None'}</Text> },
                { key: 'relies', content: <Text>{p.reliesOn.map((c) => c.contract).join(', ') || 'None'}</Text> },
              ],
            }))}
          />
          {board.hiddenPlans > 0 && <Text>{`${board.hiddenPlans} more you do not have permission to see.`}</Text>}
        </Stack>
      )}
      <Button isDisabled={busy} onClick={() => void loadSample()}>
        Load sample data
      </Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
