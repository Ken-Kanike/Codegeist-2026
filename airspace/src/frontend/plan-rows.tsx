import React, { useEffect, useState } from 'react';
import { Box, Inline, Link, Stack, Text } from '@forge/react';
import { AskRovo } from './ask-rovo';
import { BoardView, PlanView, call } from './shared';

type Row = BoardView['plans'][number];
const order = { hold: 0, caution: 1, clear: 2, landed: 3 };

function priority(plan: Row) {
  return plan.status === 'landed' ? order.landed : order[plan.verdict];
}

export function sortedPlans(board: BoardView) {
  return [...board.plans].sort((a, b) => priority(a) - priority(b));
}

function needsReason(plan: Row) {
  return plan.status === 'active' && plan.verdict !== 'clear';
}

/** A reason belongs to one verdict, so a changed verdict never shows an old reason. */
export function reasonKey(plan: Pick<Row, 'workItem' | 'verdict'>) {
  return `${plan.workItem} ${plan.verdict}`;
}

/** Keeps the reasons already on screen while a refresh looks them up again. */
export function usePlanReasons(board?: BoardView) {
  const [result, setResult] = useState<{ repo: string; reasons: Record<string, string> }>();

  useEffect(() => {
    if (!board) return;
    const current = board;
    const pending = sortedPlans(current).filter(needsReason).values();
    let cancelled = false;

    async function load() {
      while (!cancelled) {
        const next = pending.next();
        if (next.done) return;
        const { workItem, verdict } = next.value;
        let reason = 'Reason unavailable. Reload to try again.';
        try {
          const plan = await call<PlanView>('getPlan', { repo: current.repo, workItem });
          if (plan.verdict === verdict) reason = plan.findings[0]?.brief || reason;
          else reason = 'Verdict changed. Reload to see the latest plan.';
        } catch {
          // A failed lookup should only affect its own row.
        }
        if (cancelled) return;
        setResult((previous) => ({
          repo: current.repo,
          reasons: { ...(previous?.repo === current.repo ? previous.reasons : {}), [reasonKey({ workItem, verdict })]: reason },
        }));
      }
    }

    // Bound simultaneous Jira lookups and stop consuming the queue when the board changes.
    for (let i = 0; i < 3; i++) void load();
    return () => { cancelled = true; };
  }, [board]);

  return result && result.repo === board?.repo ? result.reasons : {};
}

export function WorkItemCell({ repo, plan, reason }: { repo: string; plan: Row; reason?: string }) {
  const { workItem, summary } = plan;
  return (
    <Box paddingBlock="space.100">
      <Stack space="space.050">
        <Text weight="semibold">
          {plan.sample || workItem.startsWith('SAMPLE-')
            ? workItem
            : <Link href={`/browse/${workItem}`}>{workItem}</Link>}
        </Text>
        {summary && <Text>{summary}</Text>}
        {needsReason(plan) && (
          <Text size="small" color="color.text.subtle">{reason ?? 'Loading reason…'}</Text>
        )}
        {plan.status === 'active' && plan.verdict === 'hold' && (
          <Inline>
            <AskRovo prompt={`In the repository ${repo}, why is ${workItem} on hold, and what are the ways forward?`}>Ask Rovo why</AskRovo>
          </Inline>
        )}
      </Stack>
    </Box>
  );
}
