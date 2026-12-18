import React from 'react';
import { Box, Button, ButtonGroup, CodeBlock, Inline, SectionMessage, Stack, Text, xcss } from '@forge/react';
import { ContractName } from './contract-name';
import type { Agreement } from '../core/types';
import type { BoardView } from './shared';

const shapeStyles = xcss({ flexGrow: 1, width: '19rem' });

interface AgreementCardProps {
  agreement: Agreement;
  plans: BoardView['plans'];
  busy: boolean;
  onDecide: (id: string, accept: boolean) => void;
}

export function AgreementCard({ agreement, plans, busy, onDecide }: AgreementCardProps) {
  const parties = plans.filter((p) => p.status === 'active' && agreement.parties.includes(p.workItem));
  const changers = parties.filter((p) => p.changes.some((c) => c.contract === agreement.contract));
  const reliers = parties.filter((p) => p.reliesOn.some((r) => r.contract === agreement.contract));
  const beforeShapes = [...new Set(changers
    .flatMap((p) => p.changes)
    .filter((c) => c.contract === agreement.contract)
    .map((c) => c.before)
    .filter((shape): shape is string => Boolean(shape)))];

  return (
    <SectionMessage appearance="warning" title={`Agreement needed: ${agreement.parties.join(' and ')}`}>
      <Stack space="space.200">
        <ContractName contract={agreement.contract} />
        <Inline space="space.400" shouldWrap>
          <Stack space="space.050">
            <Text color="color.text.subtle" size="small">Changes</Text>
            <Text weight="semibold">{changers.map((p) => p.workItem).join(', ') || 'Not shown'}</Text>
          </Stack>
          <Stack space="space.050">
            <Text color="color.text.subtle" size="small">Relies on</Text>
            <Text weight="semibold">{reliers.map((p) => p.workItem).join(', ') || 'Not shown'}</Text>
          </Stack>
        </Inline>
        <Inline space="space.200" shouldWrap alignBlock="start">
          <Box xcss={shapeStyles}>
            <Stack space="space.100">
              <Text weight="semibold">Before</Text>
              {beforeShapes.length > 0 ? (
                <CodeBlock text={beforeShapes.join('\n')} language="text" showLineNumbers={false} shouldWrapLongLines />
              ) : (
                <Text color="color.text.subtle">Previous shape unavailable.</Text>
              )}
            </Stack>
          </Box>
          <Box xcss={shapeStyles}>
            <Stack space="space.100">
              <Text weight="semibold">After</Text>
              <CodeBlock text={agreement.shape} language="text" showLineNumbers={false} shouldWrapLongLines />
            </Stack>
          </Box>
        </Inline>
        {agreement.note && <Text>{agreement.note}</Text>}
        <Text>Accept to agree on the new shape. Airspace will check the affected plans again.</Text>
        <ButtonGroup>
          <Button appearance="primary" isDisabled={busy} onClick={() => onDecide(agreement.id, true)}>
            Accept
          </Button>
          <Button isDisabled={busy} onClick={() => onDecide(agreement.id, false)}>
            Reject
          </Button>
        </ButtonGroup>
      </Stack>
    </SectionMessage>
  );
}
