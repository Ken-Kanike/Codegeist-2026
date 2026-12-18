import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Inline, Lozenge, SectionMessage, Spinner, Stack, Text, useProductContext } from '@forge/react';
import { LOZENGE, PlanView, call } from './shared';

const labels = { clear: 'Clear', caution: 'Caution', hold: 'Hold' };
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

  useEffect(() => {
    let cancelled = false;
    void loadPlans(workItem).catch(() => ({ plans: [], failed: true })).then((data) => {
      if (!cancelled) setResult(data);
    });
    return () => { cancelled = true; };
  }, [workItem]);

  if (!result) return <Spinner label="Loading plans" />;
  const { plans, failed } = result;
  if (!failed && !plans.length) return <Text>No plan yet. An AI agent files one when it starts this work.</Text>;
  return (
    <Stack space="space.200">
      {plans.map(({ repo, plan }) => (
        <Stack key={repo} space="space.100">
          <Inline space="space.100" alignBlock="center" shouldWrap>
            <Lozenge appearance={LOZENGE[plan.verdict]}>{labels[plan.verdict]}</Lozenge>
            <Text color="color.text.subtle">{repo}</Text>
          </Inline>
          <Text>{plan.nextStep}</Text>
          {plan.agreements.some((agreement) => agreement.status === 'proposed') && (
            <SectionMessage appearance="warning" title="Agreement needed">
              <Text>Open the Airspace page to review the proposed agreement.</Text>
            </SectionMessage>
          )}
          {plan.findings.slice(0, findingLimit).map((finding, index) => (
            <Stack key={index} space="space.025">
              <Text weight="semibold">{finding.subject}</Text>
              <Text>{finding.brief}</Text>
            </Stack>
          ))}
          {plan.findings.length > findingLimit && (
            <Text color="color.text.subtle">{`and ${plan.findings.length - findingLimit} more`}</Text>
          )}
        </Stack>
      ))}
      {failed && (
        <SectionMessage appearance="error">
          <Text>Airspace could not check every repository. Reload the work item to try again.</Text>
        </SectionMessage>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
