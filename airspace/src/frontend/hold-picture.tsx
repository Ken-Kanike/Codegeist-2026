import React from 'react';
import { Box, Icon, Inline, Stack, Text, xcss } from '@forge/react';
import { contractsMatch } from '../core/contracts';
import { ContractName } from './contract-name';
import type { BoardView } from './shared';
import { VerdictBadge } from './verdict-badge';

type Plans = BoardView['plans'];

export function rolesFor(contract: string, plans: Plans) {
  const matches = (item: { contract: string }) => contractsMatch(item.contract, contract);
  return {
    contract,
    changers: plans.filter(p => p.changes.some(matches)),
    reliers: plans.filter(p => p.reliesOn.some(matches)),
  };
}

// The board supplies verdicts. A shared contract gives context, not a new verdict.
export function sharedOnHold(active: Plans, proposed: BoardView['agreements']) {
  if (!active.some(p => p.verdict === 'hold')) return [];
  const contracts = new Set(active.flatMap(p => [...p.changes, ...p.reliesOn].map(c => c.contract)));
  const pictures = [];
  for (const contract of contracts) {
    if (proposed.some(a => contractsMatch(a.contract, contract))) continue;
    const roles = rolesFor(contract, active);
    const parties = new Set([...roles.changers, ...roles.reliers]);
    if (!roles.changers.length || parties.size < 2 || ![...parties].some(p => p.verdict === 'hold')) continue;
    // A file wildcard can include unrelated exports. Show the specific symbols instead.
    if (contract.endsWith('#*') && [...parties].some(p =>
      [...p.changes, ...p.reliesOn].some(c => c.contract !== contract && contractsMatch(c.contract, contract))
    )) continue;
    pictures.push(roles);
  }
  return pictures;
}

const node = xcss({ flexGrow: 1, width: '13rem', maxWidth: '100%', borderRadius: 'radius.small' });

function PlanGroup({ label, plans }: { label: 'Changes' | 'Relies on'; plans: Plans }) {
  if (!plans.length) return null;
  return (
    <Box xcss={node} padding="space.150" backgroundColor="color.background.neutral">
      <Inline spread="space-between" space="space.100" alignBlock="center">
        {label === 'Relies on' && <Icon glyph="arrow-left" label="Uses the contract" color="color.text.information" />}
        <Stack space="space.075">
          <Text size="small" color="color.text.subtle">{label}</Text>
          {plans.map(p => (
            <Inline key={p.workItem} space="space.100" alignBlock="center" shouldWrap>
              <Text weight="semibold">{p.workItem}</Text>
              <VerdictBadge verdict={p.verdict} />
            </Inline>
          ))}
        </Stack>
        {label === 'Changes' && <Icon glyph="arrow-right" label="Changes the contract" color="color.text.information" />}
      </Inline>
    </Box>
  );
}

export function HoldPicture({ contract, changers, reliers }: ReturnType<typeof rolesFor>) {
  return (
    <Inline space="space.100" alignBlock="stretch" shouldWrap>
      <PlanGroup label="Changes" plans={changers} />
      <Box xcss={node} padding="space.150" backgroundColor="color.background.information">
        <Stack space="space.075">
          <Inline space="space.075" alignBlock="center">
            <Icon glyph="branch" label="" size="small" color="color.text.information" />
            <Text size="small" color="color.text.information">Contract</Text>
          </Inline>
          <ContractName contract={contract} />
        </Stack>
      </Box>
      <PlanGroup label="Relies on" plans={reliers} />
    </Inline>
  );
}
