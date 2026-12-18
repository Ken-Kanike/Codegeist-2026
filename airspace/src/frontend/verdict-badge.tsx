import React from 'react';
import { Lozenge } from '@forge/react';
import type { Verdict } from '../core/types';
import { LOZENGE } from './shared';

const labels = { clear: 'Clear', caution: 'Caution', hold: 'Hold', landed: 'Landed' };

export function VerdictBadge({ verdict }: { verdict: Verdict | 'landed' }) {
  return (
    <Lozenge appearance={verdict === 'landed' ? 'default' : LOZENGE[verdict]}>
      {labels[verdict]}
    </Lozenge>
  );
}
