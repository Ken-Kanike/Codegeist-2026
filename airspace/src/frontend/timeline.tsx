import React, { useState } from 'react';
import { Box, Button, Heading, Inline, Lozenge, Stack, Strong, Text, xcss } from '@forge/react';
import type { TimelineEvent } from '../core/types';
import { contractLabel } from './shared';
import { VerdictBadge } from './verdict-badge';

const SHORT = 6;
const timeStyles = xcss({ width: '5rem' });
const badgeStyles = xcss({ width: '6rem' });

const REFUSED: Record<Exclude<NonNullable<TimelineEvent['reason']>, 'kept'>, string> = {
  broken: 'The code does not match the agreed shape',
  missing: 'There is no proof yet that the promise was kept',
  undeclared: 'It changed something that was not in its plan',
  waiting: 'It has to wait',
  outdated: 'Other work landed first, and this code has not caught up',
  hold: 'It would break other work',
};

function Badge({ event }: { event: TimelineEvent }) {
  switch (event.type) {
    case 'filed': return <VerdictBadge verdict={event.verdict ?? 'clear'} />;
    case 'proposed': return <Lozenge appearance="inprogress">Proposal</Lozenge>;
    case 'accepted': return <Lozenge appearance="success">Accepted</Lozenge>;
    case 'rejected': return <Lozenge appearance="removed">Rejected</Lozenge>;
    case 'refused': return <Lozenge appearance="moved">Not landed</Lozenge>;
    case 'landed': return <Lozenge appearance="success">Landed</Lozenge>;
    case 'withdrawn': return <Lozenge>Withdrawn</Lozenge>;
  }
}

/** The sentence after the work item. */
export function sentence(event: TimelineEvent): string {
  const on = event.contract ? contractLabel(event.contract).name : 'the shared code';
  const others = event.others.join(', ');
  switch (event.type) {
    case 'filed':
      return event.verdict === 'clear' || !others ? 'filed a plan. Nothing in the way.' : `filed a plan. It touches ${on}, and so does ${others}.`;
    case 'proposed': return `proposed a new shape for ${on}. ${others} would build on it too.`;
    case 'accepted': return `may go ahead: a person accepted the new shape of ${on}.`;
    case 'rejected': return `must look again: a person rejected the new shape of ${on}.`;
    case 'refused': return `tried to land. ${REFUSED[!event.reason || event.reason === 'kept' ? 'hold' : event.reason]}${others ? ` (${on}, ${others})` : ''}.`;
    case 'landed': return 'landed.';
    case 'withdrawn': return 'was withdrawn by a person.';
  }
}

/** What happened, newest first. */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  const [all, setAll] = useState(false);
  if (!events.length) return null;
  const shown = [...events].reverse().slice(0, all ? undefined : SHORT);
  return (
    <Stack space="space.100">
      <Heading as="h3" size="small">What happened</Heading>
      {shown.map((event, index) => (
        <Inline key={`${event.at}-${index}`} space="space.100" alignBlock="center">
          <Box xcss={timeStyles}><Text size="small" color="color.text.subtle">{new Date(event.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</Text></Box>
          <Box xcss={badgeStyles}><Badge event={event} /></Box>
          <Text><Strong>{event.workItem}</Strong>{` ${sentence(event)}`}</Text>
        </Inline>
      ))}
      {events.length > SHORT && (
        <Inline><Button appearance="subtle" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${events.length}`}</Button></Inline>
      )}
    </Stack>
  );
}
