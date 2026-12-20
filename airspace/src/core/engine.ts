import { sameForCallers, staysCompatible } from './compat';
import { cleanText, contractsMatch, contractsMightMatch } from './contracts';
import {
  Agreement,
  AirspaceError,
  Assessment,
  Board,
  Change,
  Finding,
  LandingItem,
  LandingReport,
  Plan,
  Reliance,
  Verdict,
} from './types';

/**
 * The decision engine. Pure functions only: no storage, no network, no AI, no clock.
 * The same board and the same plan always give the same verdict.
 */

const HOUR = 3_600_000;
export const PLAN_LIFETIME = 8 * HOUR;
export const LANDED_MEMORY = 7 * 24 * HOUR;

const RANK: Record<Verdict, number> = { clear: 0, caution: 1, hold: 2 };

export function emptyBoard(repo: string): Board {
  return { repo, plans: [], agreements: [] };
}

/** Drops expired plans, old landed plans, agreements nobody depends on any more, and proposals there is nothing left to decide on. */
export function prune(board: Board, now: number): Board {
  const plans = board.plans.filter((p) =>
    p.status === 'active' ? p.expiresAt > now : (p.landedAt ?? 0) + LANDED_MEMORY > now,
  );
  const active = plans.filter((p) => p.status === 'active');
  const changes = (p: Plan, a: Agreement) => p.changes.some((c) => contractsMatch(c.contract, a.contract));
  const agreements = board.agreements.filter((a) =>
    a.status === 'proposed'
      ? // Once the change has landed, the code has decided. A proposal also needs two sides.
        active.some((p) => changes(p, a)) && active.filter((p) => a.parties.includes(p.workItem)).length > 1
      : plans.some((p) => changes(p, a)),
  );
  return { ...board, plans, agreements };
}

export interface PlanInput {
  workItem: string;
  summary: string;
  ownerId: string;
  files: string[];
  changes: Change[];
  reliesOn: Reliance[];
  sample?: boolean;
}

/** Files a new plan, or replaces the caller's existing plan for the same work item. */
export function filePlan(board: Board, input: PlanInput, now: number): { board: Board; plan: Plan } {
  const current = prune(board, now);
  const previous = current.plans.find((p) => p.workItem === input.workItem && p.status === 'active');
  if (previous && previous.ownerId !== input.ownerId) {
    throw new AirspaceError(
      `${input.workItem} already has an active plan filed by someone else. It can be replaced once it finishes or expires.`,
    );
  }
  // An entry declared earlier keeps its place in line. A new entry joins at the back.
  const keepSince = <T extends { contract: string; since: number }>(next: T[], old: T[] = []): T[] =>
    next.map((entry) => ({
      ...entry,
      since: old.find((o) => o.contract === entry.contract)?.since ?? now,
    }));
  const plan: Plan = {
    ...input,
    changes: keepSince(input.changes, previous?.changes),
    reliesOn: keepSince(input.reliesOn, previous?.reliesOn),
    status: 'active',
    filedAt: previous?.filedAt ?? now,
    updatedAt: now,
    expiresAt: now + PLAN_LIFETIME,
  };
  return { board: replacePlan(current, plan), plan };
}

function replacePlan(board: Board, plan: Plan): Board {
  return { ...board, plans: [...board.plans.filter((p) => p.workItem !== plan.workItem), plan] };
}

export function getPlan(board: Board, workItem: string): Plan {
  const plan = board.plans.find((p) => p.workItem === workItem);
  if (!plan) throw new AirspaceError(`${workItem} has no plan for ${board.repo}. File one with file-plan first.`);
  return plan;
}

/** Compares one plan with every other live plan on the board. */
export function assess(board: Board, plan: Plan, now: number): Assessment {
  const findings: Finding[] = [];
  for (const other of prune(board, now).plans) {
    if (other.workItem === plan.workItem) continue;
    // Landed work only matters to plans that were already under way when it landed.
    if (other.status === 'landed' && (other.landedAt ?? 0) <= plan.filedAt) continue;
    findings.push(...compare(board, plan, other));
  }
  findings.sort((a, b) => RANK[b.level] - RANK[a.level] || (a.subject < b.subject ? -1 : 1));
  const verdict = findings.reduce<Verdict>((worst, f) => (RANK[f.level] > RANK[worst] ? f.level : worst), 'clear');
  return { verdict, findings };
}

function compare(board: Board, mine: Plan, theirs: Plan): Finding[] {
  const found: Finding[] = [];
  const landed = theirs.status === 'landed';
  const add = (f: Omit<Finding, 'otherWorkItem'>) => found.push({ ...f, otherWorkItem: theirs.workItem });

  /** Only the later of the two waits, so two plans can never hold each other forever. */
  const holdIfLater = (mySince: number, theirSince: number): Verdict => {
    if (landed) return 'caution';
    const iAmLater = mySince > theirSince || (mySince === theirSince && mine.workItem > theirs.workItem);
    return iAmLater ? 'hold' : 'caution';
  };

  for (const change of mine.changes) {
    for (const other of theirs.changes) {
      if (!contractsMatch(change.contract, other.contract)) continue;
      const duplicate = change.kind === 'add' && other.kind === 'add';
      const agreement = agreementFor(board, change.contract);
      const agreed = agreement && [change, other].every((c) => sameForCallers(agreement.contract, c.after, agreement.shape));
      add({
        type: duplicate ? 'duplicate-add' : 'both-change',
        level: agreed ? 'caution' : holdIfLater(change.since, other.since),
        subject: change.contract,
        brief: `${duplicate ? 'Both plans create this. One should reuse the other.' : 'Both plans change this.'} ${describe(theirs, other)}`,
        ...(agreement ? { agreementId: agreement.id } : {}),
      });
    }
    for (const reliance of theirs.reliesOn) {
      if (change.kind === 'add' || !contractsMatch(change.contract, reliance.contract)) continue;
      if (landed) {
        if (isBreaking(change)) add({ type: 'breaks-other', level: 'caution', subject: change.contract, brief: usedByLanded(theirs, change) });
        continue;
      }
      const state = agreementState(board, change);
      add({
        type: 'breaks-other',
        level: state.agreed ? 'clear' : state.departed || isBreaking(change) ? holdIfLater(change.since, reliance.since) : 'caution',
        subject: change.contract,
        brief: state.agreed
          ? `${theirs.workItem} relies on this and is building against the agreed shape: "${state.agreement!.shape}". Deliver exactly that.`
          : state.departed
            ? `Your plan no longer matches the agreed shape "${state.agreement!.shape}". ${theirs.workItem} is building against it. Go back to it, or propose a new agreement.`
            : isBreaking(change)
              ? holdIfLater(change.since, reliance.since) === 'hold'
                ? `${theirs.workItem} relies on this today. Propose an agreement on the new shape before you change it.`
                : `${theirs.workItem} relies on this too, but you were first. Go ahead and deliver exactly the shape in your plan. ${theirs.workItem} waits for it.`
              : `${theirs.workItem} relies on this. Its calls keep working with your new shape. Deliver exactly that shape, and do not change what existing calls do.`,
        ...(state.agreement ? { agreementId: state.agreement.id } : {}),
      });
    }
  }

  for (const reliance of mine.reliesOn) {
    for (const other of theirs.changes) {
      if (!contractsMatch(reliance.contract, other.contract)) continue;
      const state = agreementState(board, other);
      if (other.kind === 'add') {
        if (!landed) {
          add({
            type: 'not-there-yet',
            level: 'caution',
            subject: other.contract,
            brief: `This does not exist yet. ${describe(theirs, other)}`,
          });
        }
        continue;
      }
      add({
        type: 'broken-by-other',
        level: state.agreed
          ? 'clear'
          : state.departed || isBreaking(other)
            ? holdIfLater(reliance.since, other.since)
            : 'caution',
        subject: other.contract,
        brief: state.agreed
          ? `Agreed shape: "${state.agreement!.shape}". Build against it now, even though your branch still has the old one. ${
              landed ? `${theirs.workItem} has landed, so update your branch.` : `Merge after ${theirs.workItem}.`
            }`
          : `${describe(theirs, other)}${other.kind === 'signature' && !isBreaking(other) ? ' Calls written for the old shape keep working.' : ''}${landed && isBreaking(other) ? ' Update your branch, build against the new shape, and file your plan again.' : ''}`,
        ...(state.agreement ? { agreementId: state.agreement.id } : {}),
      });
    }
  }

  if (!landed) {
    const shared = mine.files.filter((f) => theirs.files.includes(f));
    for (const file of shared) {
      add({
        type: 'same-file',
        level: 'caution',
        subject: file,
        brief: `${theirs.workItem} also edits this file. Git will show any overlap when you merge. Keep your edit small.`,
      });
    }
    const myContracts = [...mine.changes, ...mine.reliesOn].map((c) => c.contract);
    for (const other of theirs.changes) {
      const guess = myContracts.find((c) => contractsMightMatch(c, other.contract));
      if (guess) {
        add({
          type: 'possible-match',
          level: 'caution',
          subject: guess,
          brief: `Same name, different file. Check whether you both mean the same thing. ${describe(theirs, other)}`,
        });
      }
    }
  }
  return found;
}

/** The files of landed work that may call this contract, without the file the contract itself is in. */
const callersOf = (landed: Plan, change: Change) => landed.files.filter((f) => !change.contract.startsWith(`code:${f}#`));

function usedByLanded(landed: Plan, change: Change): string {
  const files = callersOf(landed, change);
  return `${landed.workItem} has landed code that uses the old shape. Update your branch and change its calls too.${
    files.length ? ` File your plan again with the files you change there: ${files.join(', ')}.` : ''
  }`;
}

function describe(plan: Plan, change: Change): string {
  const verb = plan.status === 'landed' ? 'has changed' : 'plans to change';
  const parts = [`${plan.workItem} ${verb} ${change.contract} (${change.kind}).`];
  if (change.before) parts.push(`Before: "${change.before}".`);
  if (change.after) parts.push(`After: "${change.after}".`);
  return parts.join(' ');
}

export function agreementFor(board: Board, contract: string): Agreement | undefined {
  return board.agreements.find((a) => a.status === 'accepted' && contractsMatch(a.contract, contract));
}

/** False when code written for the old shape keeps working, as far as the two shapes can tell. */
export function isBreaking(change: Change): boolean {
  if (change.kind === 'add' || change.kind === 'behaviour') return false;
  return !(change.kind === 'signature' && staysCompatible(change.contract, change.before, change.after));
}

function agreementState(board: Board, change: Change) {
  const agreement = agreementFor(board, change.contract);
  const agreed = !!agreement && sameForCallers(change.contract, change.after, agreement.shape);
  return { agreement, agreed, departed: !!agreement && !agreed };
}

export function proposeAgreement(
  board: Board,
  input: { id: string; workItem: string; ownerId: string; contract: string; shape: string; note: string },
  now: number,
): { board: Board; agreement: Agreement } {
  const current = prune(board, now);
  const proposer = getPlan(current, input.workItem);
  if (proposer.ownerId !== input.ownerId) {
    throw new AirspaceError(`Only the person who filed the plan for ${input.workItem} can propose for it.`);
  }
  const shape = cleanText(input.shape);
  if (!shape) throw new AirspaceError('shape is required: the exact new signature or format both sides will use.');

  const active = current.plans.filter((p) => p.status === 'active');
  const changers = active.filter((p) => p.changes.some((c) => contractsMatch(c.contract, input.contract)));
  const reliers = active.filter((p) => p.reliesOn.some((r) => contractsMatch(r.contract, input.contract)));
  const parties = [...new Set([...changers, ...reliers].map((p) => p.workItem))].sort();
  if (!parties.includes(input.workItem)) {
    throw new AirspaceError(`The plan for ${input.workItem} does not mention ${input.contract}.`);
  }
  if (changers.length === 0) throw new AirspaceError(`No active plan changes ${input.contract}, so there is nothing to agree.`);
  if (parties.length < 2) {
    const mine = proposer.changes.find((c) => contractsMatch(c.contract, input.contract) && isBreaking(c));
    const landed = mine && current.plans.find((p) => p.status === 'landed' && (p.landedAt ?? 0) > proposer.filedAt && p.reliesOn.some((r) => contractsMatch(r.contract, input.contract)));
    throw new AirspaceError(`No other active plan touches ${input.contract}. ${landed ? usedByLanded(landed, mine) : 'Carry on.'}`);
  }

  const agreement: Agreement = {
    id: input.id,
    contract: input.contract,
    shape,
    note: cleanText(input.note),
    proposedBy: input.workItem,
    parties,
    status: 'proposed',
    createdAt: now,
  };
  // A new proposal replaces an open one. An accepted one stays in force until a person decides again.
  const others = current.agreements.filter((a) => a.contract !== input.contract || a.status === 'accepted');
  return { board: { ...current, agreements: [...others, agreement] }, agreement };
}

/** Called only from the Jira screens, so a person always makes this decision. */
export function decideAgreement(
  board: Board,
  input: { id: string; accept: boolean; decidedBy: string },
  now: number,
): { board: Board; agreement: Agreement } {
  const current = prune(board, now);
  const found = current.agreements.find((a) => a.id === input.id);
  if (!found) throw new AirspaceError('There is nothing left to decide here. The work has landed or stopped, or a newer proposal replaced this one.');
  if (found.status !== 'proposed') throw new AirspaceError(`This agreement was already ${found.status}.`);
  const agreement: Agreement = {
    ...found,
    status: input.accept ? 'accepted' : 'rejected',
    decidedBy: input.decidedBy,
    decidedAt: now,
  };
  const agreements = current.agreements
    .filter((a) => a.id !== found.id && !(input.accept && a.contract === found.contract))
    .concat(agreement);
  const plans = !input.accept
    ? current.plans
    : current.plans.map((p) =>
        p.status === 'active'
          ? {
              ...p,
              changes: p.changes.map((c) =>
                contractsMatch(c.contract, found.contract) ? { ...c, after: found.shape } : c,
              ),
            }
          : p,
      );
  return { board: { ...current, plans, agreements }, agreement };
}

/** Takes an active plan off the board, for example when an agent gave up. Others stop waiting for it. */
export function withdrawPlan(board: Board, workItem: string, now: number): Board {
  const current = prune(board, now);
  if (getPlan(current, workItem).status === 'landed') throw new AirspaceError(`${workItem} has already landed, so there is nothing to withdraw.`);
  return prune({ ...current, plans: current.plans.filter((p) => p.workItem !== workItem) }, now);
}

const activeUsers = (board: Board, plan: Plan, contract: string): string[] =>
  board.plans
    .filter((p) => p.status === 'active' && p.workItem !== plan.workItem && p.reliesOn.some((r) => contractsMatch(r.contract, contract)))
    .map((p) => p.workItem);

/**
 * The landing check. Compares what the code really changed with what was planned and agreed.
 * `actual` is undefined when the agent sent no scan.
 */
export function finishPlan(
  board: Board,
  input: { workItem: string; ownerId: string; actual?: Change[] },
  now: number,
): { board: Board; report: LandingReport } {
  const current = prune(board, now);
  const plan = getPlan(current, input.workItem);
  if (plan.ownerId !== input.ownerId) throw new AirspaceError(`Only the person who filed the plan for ${plan.workItem} can finish it.`);
  if (plan.status === 'landed') throw new AirspaceError(`${plan.workItem} has already landed.`);

  const items: LandingItem[] = [];
  const actual = input.actual;

  for (const change of plan.changes) {
    const agreement = agreementFor(current, change.contract);
    if (!agreement) continue;
    const real = actual?.find((a) => contractsMatch(a.contract, agreement.contract));
    if (!real) {
      items.push({
        contract: agreement.contract,
        result: 'missing',
        detail: actual
          ? `You agreed to deliver "${agreement.shape}" but the scan shows no such change.`
          : `You agreed to deliver "${agreement.shape}". Run the scanner and send its output to prove it.`,
        blocking: true,
      });
    } else {
      const kept = sameForCallers(agreement.contract, real.after, agreement.shape);
      items.push({
        contract: agreement.contract,
        result: kept ? 'kept' : 'broken',
        detail: kept ? `Matches the agreed shape.` : `Agreed "${agreement.shape}" but the code has "${real.after ?? 'nothing'}".`,
        blocking: !kept,
        ...(kept ? {} : { shapes: { agreed: agreement.shape, actual: real.after ?? '' } }),
      });
    }
  }

  // "Old calls keep working" is only a promise until a scan shows it.
  for (const change of actual ? [] : plan.changes) {
    if (change.kind !== 'signature' || isBreaking(change) || agreementFor(current, change.contract)) continue;
    const users = activeUsers(current, plan, change.contract);
    if (!users.length) continue;
    items.push({
      contract: change.contract,
      result: 'missing',
      detail: `${users.join(', ')} relies on this. Run the scanner and send its output to show that old calls keep working.`,
      blocking: true,
    });
  }

  const undeclared = (actual ?? []).filter(
    (a) => a.kind !== 'add' && !plan.changes.some((c) => contractsMatch(c.contract, a.contract)),
  );
  for (const change of undeclared) {
    const affected = activeUsers(current, plan, change.contract);
    items.push({
      contract: change.contract,
      result: 'undeclared',
      detail: affected.length
        ? `This change was not in your plan, and ${affected.join(', ')} relies on it.`
        : 'This change was not in your plan. No active plan relies on it.',
      blocking: affected.length > 0,
    });
  }

  for (const reliance of plan.reliesOn) {
    const changerOf = (agreement: Agreement) =>
      current.plans.find(
        (p) => p.workItem !== plan.workItem && p.status === 'active' && p.changes.some((c) => contractsMatch(c.contract, agreement.contract)),
      );
    // Work built against an agreed shape only runs once the change itself is in.
    const agreement = agreementFor(current, reliance.contract);
    const changer = agreement && changerOf(agreement);
    if (changer) {
      items.push({
        contract: agreement.contract,
        result: 'waiting',
        detail: `${changer.workItem} must land first, because your code uses the shape it is about to deliver.`,
        blocking: true,
      });
      continue;
    }
    // Landing on the old shape now would break this code if the open proposal is accepted later.
    const open = current.agreements.find(
      (a) => a.status === 'proposed' && contractsMatch(a.contract, reliance.contract) && changerOf(a),
    );
    if (!open) continue;
    items.push({
      contract: open.contract,
      result: 'waiting',
      detail: `A person must first accept or reject the proposed shape "${open.shape}" on the Airspace page in Jira. Your code relies on this contract.`,
      blocking: true,
    });
  }

  // Judge what was really built. A plan that promised a harmless change must not land a breaking one.
  // An agreed shape stays on the plan, because the other side is building against it.
  const asBuilt = (c: Change): Change => {
    const real = actual?.find((a) => a.contract === c.contract);
    return real && !agreementFor(current, c.contract) ? { ...real, since: c.since } : c;
  };
  // Record undeclared changes on the plan so that every other plan sees them from now on.
  const widened: Plan = { ...plan, changes: [...plan.changes.map(asBuilt), ...undeclared.map((c) => ({ ...c, since: now }))] };

  // Work that landed since this plan was filed may not be in this branch yet. Filing again shows that it was dealt with.
  for (const other of current.plans) {
    if (other.status !== 'landed' || (other.landedAt ?? 0) <= plan.filedAt) continue;
    for (const change of widened.changes.filter(isBreaking)) {
      const files = callersOf(other, change);
      if (!other.reliesOn.some((r) => contractsMatch(r.contract, change.contract)) || !files.length || files.some((f) => plan.files.includes(f))) continue;
      items.push({ contract: change.contract, result: 'outdated', detail: usedByLanded(other, change), blocking: true });
    }
    for (const change of other.changes.filter(isBreaking)) {
      if (!plan.reliesOn.some((r) => contractsMatch(r.contract, change.contract))) continue;
      if ((other.landedAt ?? 0) < plan.updatedAt || agreementState(current, change).agreed) continue;
      items.push({
        contract: change.contract,
        result: 'outdated',
        detail: `${other.workItem} landed a new shape after you filed: "${change.after ?? 'removed'}". Update your branch, build against it, run the tests, then file your plan again.`,
        blocking: true,
      });
    }
  }

  const assessment = assess(current, widened, now);
  const landed = assessment.verdict !== 'hold' && !items.some((i) => i.blocking);
  const next: Plan = landed
    ? {
        ...widened,
        status: 'landed',
        updatedAt: now,
        landedAt: now,
        changes: widened.changes.map((c) => {
          const real = actual?.find((a) => a.contract === c.contract);
          return real ? { ...real, since: c.since } : c;
        }),
      }
    : widened;
  return {
    board: replacePlan(current, next),
    report: { landed, verified: actual !== undefined, items, assessment },
  };
}
