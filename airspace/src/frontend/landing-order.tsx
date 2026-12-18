import React from 'react';
import { Heading, Inline, Lozenge, SectionMessage, Stack, Text } from '@forge/react';
import type { LandingOrder } from '../core/order';

/** Shown only when the order matters. Unrelated work can land at any time. */
export function LandingOrderView({ order }: { order: LandingOrder }) {
  const last = Math.max(0, ...order.steps.map((s) => s.step));
  if (last < 2 && !order.circular.length && !order.undecided.length) return null;
  return (
    <Stack space="space.100">
      <Heading as="h3" size="small">Landing order</Heading>
      {last > 1 && Array.from({ length: last }, (_, i) => i + 1).map((step) => (
        <Inline key={step} space="space.100" alignBlock="center" shouldWrap>
          <Lozenge>{`Step ${step}`}</Lozenge>
          {order.steps.filter((s) => s.step === step).map((s) => (
            <Inline key={s.workItem} space="space.050" alignBlock="center">
              <Text weight="semibold">{s.workItem}</Text>
              {s.after.length > 0 && <Text color="color.text.subtle">{`after ${s.after.join(', ')}`}</Text>}
            </Inline>
          ))}
        </Inline>
      ))}
      {order.undecided.length > 0 && (
        <Text color="color.text.subtle">{`Waiting for someone to press Accept or Reject: ${order.undecided.join(', ')}`}</Text>
      )}
      {order.circular.length > 0 && (
        <SectionMessage appearance="warning" title="These work items wait for each other">
          <Text>{`${order.circular.join(', ')}. Split one of them, or combine the parts that depend on each other.`}</Text>
        </SectionMessage>
      )}
    </Stack>
  );
}
