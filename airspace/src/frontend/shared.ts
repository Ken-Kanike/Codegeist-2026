import { invoke } from '@forge/bridge';
import type { LandingOrder } from '../core/order';
import type { Agreement, Assessment, Plan, TimelineEvent, Verdict } from '../core/types';

export function contractLabel(contract: string) {
  const separator = contract.indexOf(':');
  const kind = contract.slice(0, separator);
  const value = contract.slice(separator + 1);
  if (separator > 0 && value) {
    if (kind === 'code') {
      const hash = value.lastIndexOf('#');
      if (hash > 0 && hash < value.length - 1) {
        const symbol = value.slice(hash + 1);
        return { name: symbol === '*' ? 'All exports' : symbol, detail: value.slice(0, hash) };
      }
    }
    if (kind === 'api') return { name: value, detail: 'API' };
    if (kind === 'table') return { name: value, detail: 'Table' };
    if (kind === 'event') return { name: value, detail: 'Event' };
  }
  return { name: contract, detail: '' };
}

export interface BoardView {
  repo: string;
  plans: (Plan & { verdict: Verdict })[];
  hiddenPlans: number;
  agreements: Agreement[];
  landingOrder: LandingOrder;
  timeline: TimelineEvent[];
}

export interface PlanView extends Assessment {
  workItem: string;
  status: Plan['status'];
  nextStep: string;
  agreements: Agreement[];
  landAfter: string[];
}

export const LOZENGE: Record<Verdict, 'success' | 'moved' | 'removed'> = {
  clear: 'success',
  caution: 'moved',
  hold: 'removed',
};

/** Calls the backend. Throws an Error with a readable message when the backend refuses. */
export async function call<T>(name: string, payload: Record<string, unknown> = {}): Promise<T> {
  const result: unknown = await invoke(name, payload);
  if (typeof result === 'object' && result !== null && 'error' in result) {
    throw new Error(String((result as { error: unknown }).error));
  }
  return result as T;
}
