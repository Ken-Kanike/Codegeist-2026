import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Box, Button, Icon, Inline, SectionMessage, Spinner, Stack, Text, useProductContext, xcss } from '@forge/react';
import { ContractName } from './contract-name';
import { VerdictBadge } from './verdict-badge';
import { PlanView, call } from './shared';

const findingStyles = xcss({ borderRadius: 'radius.small' });
const findingLimit = 3;

const App = () => {
  const key = (useProductContext()?.extension as { issue?: { key?: string } } | undefined)?.issue?.key;
  return key ? <WorkItemPlans key={key} workItem={key} /> : <Spinner label="Loading work item" />;
};

interface PanelResult {
  plans: { repo: string; plan: PlanView }[];
  failed: boolean;
}

async function loadPlans(workItem: string): Promise<PanelResult> {
  const repos = await call<string[]>('listRepos');
  const results = await Promise.allSettled(
    repos.map((repo) => call<PlanView>('getPlan', { repo, workItem })),
  );
  const plans: PanelResult['plans'] = [];
  let failed = false;
  results.forEach((result, index) => {
    const repo = repos[index]!;
    if (result.status === 'fulfilled') {
      plans.push({ repo, plan: result.value });
    } else if (!(result.reason instanceof Error && result.reason.message.startsWith(`${workItem} has no plan for `))) {
      failed = true;
    }
  });
  return { plans, failed };
}

const WorkItemPlans = ({ workItem }: { workItem: string }) => {
  const [result, setResult] = useState<PanelResult>();
  const [asking, setAsking] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const withdraw = async (repo: string) => {
    setBusy(true);
    setError(undefined);
    try {
      await call('withdrawPlan', { repo, workItem });
      setAsking(undefined);
      setResult(await loadPlans(workItem));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Airspace did not answer. Try again.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void loadPlans(workItem).catch(() => ({ plans: [], failed: true })).then((data) => {
      if (!cancelled) setResult(data);
    });
    return () => { cancelled = true; };
  }, [workItem]);

  if (!result) return <Spinner label="Loading plans" />;
  const { plans, failed } = result;
  if (!failed && !plans.length) {
    return (
      <Box backgroundColor="elevation.surface.sunken" padding="space.200" xcss={findingStyles}>
        <Stack space="space.050">
          <Inline alignBlock="center" space="space.100">
            <Icon glyph="clipboard" label="" size="small" />
            <Text weight="semibold">No plan yet.</Text>
          </Inline>
          <Text color="color.text.subtle">An AI agent files one when it starts this work.</Text>
        </Stack>
      </Box>
    );
  }
  return (
    <Stack space="space.200">
      {plans.map(({ repo, plan }) => plan.status === 'landed' ? (
        <Stack key={repo} space="space.100">
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <VerdictBadge verdict="landed" />
            <Text weight="semibold">{repo}</Text>
          </Inline>
          <Text>{plan.nextStep}</Text>
        </Stack>
      ) : (
        <Stack key={repo} space="space.100">
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <VerdictBadge verdict={plan.verdict} />
            <Text weight="semibold">{repo}</Text>
          </Inline>
          <Text>{plan.nextStep}</Text>
          {plan.landAfter.length > 0 && <Text>{`Land this after ${plan.landAfter.join(', ')}.`}</Text>}
          {plan.agreements.some((agreement) => agreement.status === 'proposed') && (
            <SectionMessage appearance="warning" title="Agreement needed">
              <Text>Open the Airspace page to review the proposed agreement.</Text>
            </SectionMessage>
          )}
          {plan.findings.slice(0, findingLimit).map((finding, index) => (
            <Box key={index} backgroundColor="elevation.surface.sunken" padding="space.150" xcss={findingStyles}>
              <Stack space="space.100">
                <Inline spread="space-between" alignBlock="start" space="space.100" shouldWrap>
                  <ContractName contract={finding.subject} />
                  {finding.level !== plan.verdict && <VerdictBadge verdict={finding.level} />}
                </Inline>
                <Text>{finding.brief}</Text>
              </Stack>
            </Box>
          ))}
          {plan.findings.length > findingLimit && (
            <Text color="color.text.subtle">{`and ${plan.findings.length - findingLimit} more`}</Text>
          )}
          {asking === repo ? (
            <Inline space="space.100" alignBlock="center" shouldWrap>
              <Text>Withdraw this plan? Other work stops waiting for it. The agent must not continue.</Text>
              <Button appearance="danger" isDisabled={busy} onClick={() => void withdraw(repo)}>Yes, withdraw</Button>
              <Button isDisabled={busy} onClick={() => setAsking(undefined)}>Keep it</Button>
            </Inline>
          ) : (
            <Inline><Button appearance="subtle" isDisabled={busy} onClick={() => setAsking(repo)}>Withdraw plan</Button></Inline>
          )}
        </Stack>
      ))}
      {error && (
        <SectionMessage appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}
      {failed && (
        <SectionMessage appearance="error">
          <Text>Airspace could not check every repository. Reload the work item to try again.</Text>
        </SectionMessage>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
