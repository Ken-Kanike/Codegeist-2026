import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sortedPlans, usePlanReasons, WorkItemCell } from './plan-rows';
import ForgeReconciler, {
  Box,
  Button,
  DynamicTable,
  EmptyState,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Select,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Spinner,
  Stack,
  Text,
  xcss,
} from '@forge/react';
import { ConnectAgent } from './connect-agent';
import { ContractList } from './contract-name';
import { BoardView, LOZENGE, call } from './shared';
import { AgreementCard } from './agreement-card';

const summaryCardStyles = xcss({
  flexGrow: 1,
  width: '10rem',
  borderRadius: 'radius.small',
});

const WorkInProgress = ({ onConnect }: { onConnect: () => void }) => {
  const [repos, setRepos] = useState<string[]>();
  const [repo, setRepo] = useState<string>();
  const [board, setBoard] = useState<BoardView>();
  const reasons = usePlanReasons(board);
  const [error, setError] = useState<string>();
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const run = useCallback(async (work: () => Promise<void>) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    setAccepted(false);
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Airspace did not answer. Reload the page to try again.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, []);

  const show = useCallback(async (name: string) => {
    setBoard(await call<BoardView>('getBoard', { repo: name }));
    setRepo(name);
  }, []);

  const loadBoard = useCallback((preferred?: string) =>
    run(async () => {
      const result = await call<string[]>('listRepos');
      const next = preferred && result.includes(preferred) ? preferred : result[0];
      if (next) {
        await show(next);
      } else {
        setRepo(undefined);
        setBoard(undefined);
      }
      setRepos(result);
    }), [run, show]);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  useEffect(() => {
    const timer = setInterval(() => void loadBoard(repo), 15_000);
    return () => clearInterval(timer);
  }, [loadBoard, repo]);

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
      setAccepted(accept);
      setBoard(undefined);
      if (repo) await show(repo);
    });

  if (!error && (!repos || (!board && repo && busy))) return <Spinner label="Loading Airspace" />;

  const proposed = board?.agreements.filter((a) => a.status === 'proposed') ?? [];
  const activePlans = board?.plans.filter((p) => p.status === 'active') ?? [];
  const summary = [
    { label: 'In progress', count: activePlans.length },
    { label: 'On hold', count: activePlans.filter((p) => p.verdict === 'hold').length },
    { label: 'Agreements needed', count: proposed.length },
  ];

  const empty = !board || (!board.plans.length && !board.hiddenPlans && !proposed.length);
  const sample = board?.plans.some((plan) => plan.sample);
  const sampleButton = (
    <Button appearance={empty ? 'primary' : 'default'} isDisabled={busy} onClick={() => void loadSample()}>
      Load sample data
    </Button>
  );

  return (
    <Stack grow="fill" space="space.300">
      {accepted && (
        <SectionMessage appearance="success">
          <Text>Agreement accepted.</Text>
        </SectionMessage>
      )}
      {error && (
        <SectionMessage appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}
      <Inline>
        <Button isDisabled={busy} onClick={() => void loadBoard(repo)}>Refresh</Button>
      </Inline>
      {repos && repos.length > 1 && (
        <Select
          isDisabled={busy}
          options={repos.map((r) => ({ label: r, value: r }))}
          value={repo ? { label: repo, value: repo } : undefined}
          onChange={(option: { value: string }) => void run(() => show(option.value))}
        />
      )}
      {empty && !error && (
        <EmptyState
          header="No work in progress yet"
          description="Airspace flags changes that could break another agent’s work before coding starts."
          primaryAction={sampleButton}
          secondaryAction={<Button appearance="subtle" onClick={onConnect}>Connect your agent</Button>}
        />
      )}
      {sample && <Inline><Lozenge appearance="inprogress">Sample data</Lozenge></Inline>}
      {board && !empty && (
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
        <AgreementCard key={a.id} agreement={a} plans={board?.plans ?? []} busy={busy} onDecide={(id, accept) => void decide(id, accept)} />
      ))}
      {board && !empty && (
        <Stack space="space.100">
          <Heading as="h3">{`Work in progress in ${board.repo}`}</Heading>
          <DynamicTable
            head={{
              cells: ['Work item', 'Verdict', 'Changes', 'Relies on'].map((c) => ({ key: c, content: c })),
            }}
            rows={sortedPlans(board).map((p) => ({
              key: p.workItem,
              cells: [
                { key: 'item', content: <WorkItemCell plan={p} reason={reasons[p.workItem]} /> },
                {
                  key: 'verdict',
                  content: (
                    <Lozenge appearance={p.status === 'landed' ? 'default' : LOZENGE[p.verdict]}>
                      {p.status === 'landed' ? 'landed' : p.verdict}
                    </Lozenge>
                  ),
                },
                { key: 'changes', content: <ContractList items={p.changes} /> },
                { key: 'relies', content: <ContractList items={p.reliesOn} /> },
              ],
            }))}
          />
          {board.hiddenPlans > 0 && <Text>{`${board.hiddenPlans} more you do not have permission to see.`}</Text>}
        </Stack>
      )}
      {!empty && <Inline>{sampleButton}</Inline>}
    </Stack>
  );
};

const App = () => {
  const [tab, setTab] = useState(0);
  return (
    <Tabs id="airspace" selected={tab} onChange={setTab}>
      <TabList>
        <Tab>Work in progress</Tab>
        <Tab>Connect your agent</Tab>
      </TabList>
      <TabPanel>
        <WorkInProgress onConnect={() => setTab(1)} />
      </TabPanel>
      <TabPanel>
        <ConnectAgent />
      </TabPanel>
    </Tabs>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
