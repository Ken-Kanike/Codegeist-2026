import React from 'react';
import { Box, Button, CodeBlock, Inline, Lozenge, Stack, Text, xcss } from '@forge/react';
import { AskRovo } from './ask-rovo';
import { ContractName } from './contract-name';
import type { Agreement } from '../core/types';
import { type BoardView, contractLabel } from './shared';

const cardStyles = xcss({
  borderRadius: 'radius.medium',
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border',
});
const shapeStyles = xcss({ flexGrow: 1, width: '19rem', maxWidth: '100%', borderRadius: 'radius.small' });

interface AgreementCardProps {
  repo: string;
  agreement: Agreement;
  plans: BoardView['plans'];
  busy: boolean;
  onDecide: (id: string, accept: boolean) => void;
}

export function AgreementCard({ repo, agreement, plans, busy, onDecide }: AgreementCardProps) {
  const language = /^code:.*\.[cm]?tsx?#/.test(agreement.contract) ? 'typescript' : 'text';
  const parties = plans.filter((p) => p.status === 'active' && agreement.parties.includes(p.workItem));
  const changers = parties.filter((p) => p.changes.some((c) => c.contract === agreement.contract));
  const reliers = parties.filter((p) => p.reliesOn.some((r) => r.contract === agreement.contract));
  const otherParties = agreement.parties.filter(
    (key) => !changers.some((p) => p.workItem === key) && !reliers.some((p) => p.workItem === key),
  );
  const beforeShapes = [...new Set(changers
    .flatMap((p) => p.changes)
    .filter((c) => c.contract === agreement.contract)
    .map((c) => c.before)
    .filter((shape): shape is string => Boolean(shape)))];

  return (
    <Box padding="space.200" xcss={cardStyles}>
      <Stack space="space.150">
        <Inline space="space.200" spread="space-between" alignBlock="center" shouldWrap>
          <Inline space="space.150" alignBlock="center" shouldWrap>
            <Lozenge appearance="moved">Agreement needed</Lozenge>
            <ContractName contract={agreement.contract} />
          </Inline>
          <Inline space="space.300" shouldWrap>
            <Stack space="space.050">
              <Text color="color.text.subtle" size="small">Changes</Text>
              <Text weight="semibold">{changers.map((p) => p.workItem).join(', ') || 'Not shown'}</Text>
            </Stack>
            <Stack space="space.050">
              <Text color="color.text.subtle" size="small">Relies on</Text>
              <Text weight="semibold">{reliers.map((p) => p.workItem).join(', ') || 'Not shown'}</Text>
            </Stack>
          </Inline>
        </Inline>
        {otherParties.length > 0 && <Text>{`Also involved: ${otherParties.join(', ')}`}</Text>}
        <Inline space="space.150" shouldWrap alignBlock="stretch">
          <Box xcss={shapeStyles} padding="space.150" backgroundColor="color.background.danger">
            <Stack space="space.100">
              <Text weight="semibold" color="color.text.danger">Before</Text>
              {beforeShapes.length > 0 ? (
                <CodeBlock text={beforeShapes.join('\n')} language={language} showLineNumbers={false} shouldWrapLongLines />
              ) : (
                <Text color="color.text.subtle">Previous shape unavailable.</Text>
              )}
            </Stack>
          </Box>
          <Box xcss={shapeStyles} padding="space.150" backgroundColor="color.background.success">
            <Stack space="space.100">
              <Text weight="semibold" color="color.text.success">After</Text>
              <CodeBlock text={agreement.shape} language={language} showLineNumbers={false} shouldWrapLongLines />
            </Stack>
          </Box>
        </Inline>
        {agreement.note && <Text color="color.text.subtle">{agreement.note}</Text>}
        <Inline spread="space-between" alignBlock="center" shouldWrap space="space.150">
          <Text>Accepting sets the new shape and rechecks the affected plans.</Text>
          <Inline space="space.100" shouldWrap>
            <AskRovo prompt={`Help me decide on the open agreement for ${contractLabel(agreement.contract).name} in the repository ${repo}. What changes, which work is affected, and what happens if I accept or reject it?`}>
              Help me decide
            </AskRovo>
            <Button isDisabled={busy} onClick={() => onDecide(agreement.id, false)}>Reject</Button>
            <Button appearance="primary" isDisabled={busy} onClick={() => onDecide(agreement.id, true)}>Accept</Button>
          </Inline>
        </Inline>
      </Stack>
    </Box>
  );
}
