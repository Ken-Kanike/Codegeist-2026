import { contractsMatch } from './contracts';
import { assess } from './engine';
import { Board, LandingItem, LandingReport, Plan, TimelineEvent } from './types';

/** What happened in a repository, for the people who look at it. Nothing here influences a verdict. */

export const TIMELINE_LENGTH = 50;

/** Adds an event. An agent that repeats the same call does not fill the list with copies. */
export function record(board: Board, event: TimelineEvent): Board {
  const events = board.events ?? [];
  const same = (e?: TimelineEvent) => e && JSON.stringify({ ...e, at: 0 }) === JSON.stringify({ ...event, at: 0 });
  return { ...board, events: [...(same(events.at(-1)) ? events.slice(0, -1) : events), event].slice(-TIMELINE_LENGTH) };
}

export function recordFiled(board: Board, plan: Plan, now: number): Board {
  const { verdict, findings } = assess(board, plan, now);
  const causes = verdict === 'clear' ? [] : findings.filter((f) => f.level === verdict);
  return record(board, {
    at: now, type: 'filed', workItem: plan.workItem, verdict, others: [...new Set(causes.map((f) => f.otherWorkItem))],
    ...(causes[0] ? { contract: causes[0].subject } : {}),
  });
}

export function recordFinish(board: Board, workItem: string, report: LandingReport, now: number): Board {
  if (report.landed) return record(board, { at: now, type: 'landed', workItem, others: [] });
  const item: LandingItem | undefined = report.items.find((i) => i.blocking);
  const held = report.assessment.findings.filter((f) => f.level === 'hold');
  const contract = item?.contract ?? held[0]?.subject;
  // Name the work that is in the way, so a person can see who waits for whom.
  const others = item
    ? board.plans.filter((p) => p.workItem !== workItem && [...p.changes, ...p.reliesOn].some((c) => contractsMatch(c.contract, item.contract))).map((p) => p.workItem)
    : held.map((f) => f.otherWorkItem);
  return record(board, { at: now, type: 'refused', workItem, reason: item?.result ?? 'hold', others: [...new Set(others)], ...(contract ? { contract } : {}), ...(item?.shapes ? { shapes: item.shapes } : {}) });
}

/** Every work item named anywhere on the board, so that none is forgotten when hidden ones are removed. */
export function namedWorkItems(board: Board): string[] {
  const sample = new Set(board.plans.filter((p) => p.sample).map((p) => p.workItem));
  const named = [
    ...board.plans.map((p) => p.workItem),
    ...board.agreements.flatMap((a) => [a.proposedBy, ...a.parties]),
    ...(board.events ?? []).flatMap((e) => [e.workItem, ...e.others]),
  ];
  return [...new Set(named)].filter((key) => !sample.has(key));
}
