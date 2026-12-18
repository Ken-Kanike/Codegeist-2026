import { sameForCallers } from './compat';
import { contractsMatch } from './contracts';
import { agreementFor, isBreaking, prune } from './engine';
import { Board, Change, Plan } from './types';

export interface LandingStep {
  workItem: string;
  /** Work with the same number can land in any order. */
  step: number;
  after: string[];
}

export interface LandingOrder {
  steps: LandingStep[];
  /** Work items that wait for each other in a circle. A person has to split or drop one. */
  circular: string[];
  /** Work that cannot land before a person accepts or rejects an open proposal. */
  undecided: string[];
}

/** Works out a safe order for every active plan at once, not only for two of them. */
export function orderOfLanding(board: Board, now: number): LandingOrder {
  const plans = prune(board, now).plans.filter((p) => p.status === 'active').sort((a, b) => a.filedAt - b.filedAt || (a.workItem < b.workItem ? -1 : 1));
  const after = new Map(plans.map((p) => [p.workItem, new Set<string>()]));
  const wait = (who: Plan, first: Plan) => after.get(who.workItem)!.add(first.workItem);

  for (const changer of plans) {
    for (const other of plans) {
      if (changer === other) continue;
      for (const change of changer.changes) {
        for (const reliance of other.reliesOn) {
          if (!contractsMatch(change.contract, reliance.contract)) continue;
          if (change.kind === 'add' || agreed(board, change)) wait(other, changer);
          else if (isBreaking(change)) {
            if (isLater(change.since, changer, reliance.since, other)) wait(changer, other);
            else wait(other, changer);
          }
        }
        for (const theirs of other.changes) {
          if (contractsMatch(change.contract, theirs.contract) && isLater(change.since, changer, theirs.since, other)) wait(changer, other);
        }
      }
    }
  }

  const steps: LandingStep[] = [];
  const left = new Set(after.keys());
  for (let step = 1; left.size > 0; step++) {
    const ready = [...left].filter((key) => ![...after.get(key)!].some((k) => left.has(k)));
    if (ready.length === 0) break;
    for (const key of ready) left.delete(key);
    steps.push(...ready.map((workItem) => ({ workItem, step, after: [...after.get(workItem)!].sort() })));
  }
  const undecided = plans.filter((p) =>
    board.agreements.some((a) =>
      a.status === 'proposed' &&
      p.reliesOn.some((r) => contractsMatch(r.contract, a.contract)) &&
      plans.some((other) => other !== p && other.changes.some((c) => contractsMatch(c.contract, a.contract))),
    ),
  );
  return { steps, circular: inCircle([...left], after), undecided: undecided.map((p) => p.workItem).sort() };
}

/** Keeps only the work in the circle itself, not the work that merely waits behind it. */
function inCircle(keys: string[], after: Map<string, Set<string>>): string[] {
  const reaches = (from: string, goal: string) => {
    const seen = new Set<string>();
    const next = [...after.get(from)!];
    while (next.length) {
      const key = next.pop()!;
      if (key === goal) return true;
      if (seen.has(key)) continue;
      seen.add(key);
      next.push(...after.get(key)!);
    }
    return false;
  };
  return keys.filter((key) => reaches(key, key)).sort();
}

function agreed(board: Board, change: Change): boolean {
  const agreement = agreementFor(board, change.contract);
  return !!agreement && sameForCallers(change.contract, change.after, agreement.shape);
}

const isLater = (mine: number, me: Plan, theirs: number, them: Plan) => mine > theirs || (mine === theirs && me.workItem > them.workItem);
