import React from 'react';
import { Stack, Text } from '@forge/react';
import { contractLabel } from './shared';

export function ContractName({ contract }: { contract: string }) {
  const { name, detail } = contractLabel(contract);
  return (
    <Stack space="space.025">
      <Text weight="bold">{name}</Text>
      {detail && <Text size="small" color="color.text.subtle">{detail}</Text>}
    </Stack>
  );
}

export function ContractList({ items }: { items: { contract: string }[] }) {
  if (!items.length) return <Text color="color.text.subtle">None</Text>;
  return (
    <Stack space="space.100">
      {items.map(({ contract }, index) => (
        <ContractName key={`${contract}-${index}`} contract={contract} />
      ))}
    </Stack>
  );
}
