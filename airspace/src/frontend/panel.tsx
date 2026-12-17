import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Lozenge, SectionMessage, Spinner, Stack, Text, useProductContext } from '@forge/react';
import { LOZENGE, PlanView, call } from './shared';

/** Starter version. docs/04-frontend-guide.md describes the finished design. */
const App = () => {
  const key = (useProductContext()?.extension as { issue?: { key?: string } } | undefined)?.issue?.key;
  const [plans, setPlans] = useState<{ repo: string; plan: PlanView }[]>();

  useEffect(() => {
    if (!key) return;
    void (async () => {
      const repos = await call<string[]>('listRepos');
      // A repository where this work item has no plan answers with an error. Skip it.
      const found = await Promise.all(
        repos.map((repo) =>
          call<PlanView>('getPlan', { repo, workItem: key }).then((plan) => ({ repo, plan }), () => undefined),
        ),
      );
      setPlans(found.filter((f) => f !== undefined));
    })().catch(() => setPlans([]));
  }, [key]);

  if (!plans) return <Spinner label="Loading" />;
  if (plans.length === 0) return <Text>No plan filed. An AI agent files one when it starts this work.</Text>;
  return (
    <Stack space="space.200">
      {plans.map(({ repo, plan }) => (
        <Stack key={repo} space="space.100">
          <Text>
            {repo} <Lozenge appearance={LOZENGE[plan.verdict]}>{plan.verdict}</Lozenge>
          </Text>
          <Text>{plan.nextStep}</Text>
          {plan.findings.map((f, i) => (
            <SectionMessage key={i} title={`${f.otherWorkItem}: ${f.subject}`}>
              <Text>{f.brief}</Text>
            </SectionMessage>
          ))}
        </Stack>
      ))}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
