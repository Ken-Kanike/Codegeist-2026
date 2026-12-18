import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sortedPlans, usePlanReasons, WorkItemCell } from './plan-rows';
import ForgeReconciler, {
  Box,
  Button,
  DynamicTable,
  EmptyState,
  Heading,
  Icon,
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
import { BoardView, call } from './shared';
import { VerdictBadge } from './verdict-badge';
import { AgreementCard } from './agreement-card';

const summaryCardStyles = xcss({
  flexGrow: 1,
  width: '12rem',
  borderRadius: 'radius.medium',
});
const repoStyles = xcss({ width: '16rem', maxWidth: '100%' });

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
    { label: 'In progress', count: activePlans.length, background: 'color.background.information' },
    { label: 'On hold', count: activePlans.filter((p) => p.verdict === 'hold').length, background: 'color.background.danger' },
    {
      label: proposed.length === 1 ? 'Agreement needed' : 'Agreements needed',
      count: proposed.length,
      background: 'color.background.warning',
    },
  ] as const;

  const empty = !board || (!board.plans.length && !board.hiddenPlans && !proposed.length);
  const sample = board?.plans.some((plan) => plan.sample);
  const sampleButton = (
    <Button appearance={empty ? 'primary' : 'default'} isDisabled={busy} onClick={() => void loadSample()}>
      Load sample data
    </Button>
  );

  return (
    <Stack grow="fill" space="space.200">
      <Box paddingBlockStart="space.200">
        <Inline spread="space-between" alignBlock="center" space="space.100" shouldWrap>
          <Inline alignBlock="center" space="space.100" shouldWrap>
            {repo && <Icon glyph="branch" label="Repository" size="small" />}
            {repos && repos.length > 1 ? (
              <Box xcss={repoStyles}>
                <Select
                  isDisabled={busy}
                  options={repos.map((r) => ({ label: r, value: r }))}
                  value={repo ? { label: repo, value: repo } : undefined}
                  onChange={(option: { value: string }) => void run(() => show(option.value))}
                />
              </Box>
            ) : repo && <Text weight="semibold">{repo}</Text>}
            {sample && <Lozenge appearance="inprogress">Sample data</Lozenge>}
          </Inline>
          <Inline space="space.100" shouldWrap>
            {!empty && sampleButton}
            <Button iconBefore="refresh" isDisabled={busy} onClick={() => void loadBoard(repo)}>Refresh</Button>
          </Inline>
        </Inline>
      </Box>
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
      {empty && !error && (
        <EmptyState
          header="No work in progress yet"
          description="Airspace flags changes that could break another agent’s work before coding starts."
          primaryAction={sampleButton}
          secondaryAction={<Button appearance="subtle" onClick={onConnect}>Connect your agent</Button>}
        />
      )}
      {board && !empty && (
        <Inline space="space.150" shouldWrap alignBlock="stretch">
          {summary.map(({ label, count, background }) => (
            <Box key={label} backgroundColor={count ? background : 'elevation.surface.sunken'}
              paddingBlock="space.150" paddingInline="space.200" xcss={summaryCardStyles}>
              <Inline space="space.150" alignBlock="center">
                <Heading as="div" size="large">{String(count)}</Heading>
                <Text weight="medium">{label}</Text>
              </Inline>
            </Box>
          ))}
        </Inline>
      )}
      {proposed.map((a) => (
        <AgreementCard key={a.id} agreement={a} plans={board?.plans ?? []} busy={busy} onDecide={(id, accept) => void decide(id, accept)} />
      ))}
      {board && !empty && (
        <Stack space="space.100">
          <Heading as="h3" size="small">Plans</Heading>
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
                  content: <VerdictBadge verdict={p.status === 'landed' ? 'landed' : p.verdict} />,
                },
                { key: 'changes', content: <ContractList items={p.changes} /> },
                { key: 'relies', content: <ContractList items={p.reliesOn} /> },
              ],
            }))}
          />
          {board.hiddenPlans > 0 && <Text>{`${board.hiddenPlans} more you do not have permission to see.`}</Text>}
        </Stack>
      )}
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
