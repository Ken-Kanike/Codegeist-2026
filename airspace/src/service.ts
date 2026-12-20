import { LIMITS, cleanText, normalizeContract, normalizeRepo, normalizeWorkItem, parseChanges, parseFiles, parseReliesOn } from './core/contracts';
import { assess, decideAgreement, filePlan, finishPlan, getPlan, proposeAgreement, prune, withdrawPlan } from './core/engine';
import { LandingOrder, landingOrder } from './core/order';
import { record, recordFiled, recordFinish } from './core/timeline';
import { Agreement, AirspaceError, Assessment, Board, LandingReport, Plan, TimelineEvent } from './core/types';
import type { BoardStore } from './store';

/** What the service needs from Jira. Tests pass a fake. */
export interface JiraPort {
  getSummary(workItem: string): Promise<string>;
  canEdit(workItem: string): Promise<boolean>;
  hiddenKeys(board: Board): Promise<Set<string>>;
  redact<T>(value: T, hidden: Set<string>): T;
}

type Input = Record<string, unknown>;

export interface PlanReply extends Assessment {
  workItem: string;
  status: Plan['status'];
  nextStep: string;
  agreements: PublicAgreement[];
  /** Work items that must land first. */
  landAfter: string[];
}

/** What callers get. Who decided is stored, but account ids never leave the backend. */
export type PublicAgreement = Omit<Agreement, 'decidedBy'>;
const publicAgreement = ({ decidedBy: _, ...rest }: Agreement): PublicAgreement => rest;

/** Repositories described in full when nobody names one. The others are listed by name. */
const OVERVIEW = 8;

/** One implementation behind the MCP tools, the Rovo agent and the Jira screens. */
export function createService(store: BoardStore, jira: JiraPort, clock: () => number = Date.now) {
  const reply = async (board: Board, plan: Plan): Promise<PlanReply> => {
    const assessment = assess(board, plan, clock());
    const touched = new Set([...plan.changes, ...plan.reliesOn].map((c) => c.contract));
    return jira.redact(
      {
        workItem: plan.workItem,
        status: plan.status,
        ...assessment,
        nextStep: plan.status === 'landed' ? 'This work has landed. Nothing more to do here.' : nextStep(assessment),
        agreements: board.agreements.filter((a) => touched.has(a.contract)).map(publicAgreement),
        landAfter: landingOrder(board, clock()).steps.find((s) => s.workItem === plan.workItem)?.after ?? [],
      },
      await jira.hiddenKeys(board),
    );
  };

  /** Rules explain themselves with keys of other work. Those must not reach someone who cannot see it, also not in an error. */
  const guarded = async <T>(repo: string, run: () => Promise<T>): Promise<T> => {
    try {
      return await run();
    } catch (error) {
      if (!(error instanceof AirspaceError)) throw error;
      throw new AirspaceError(jira.redact(error.message, await jira.hiddenKeys(await store.read(repo))));
    }
  };

  /** Asked before anything else, so no answer tells a stranger whether a hidden work item has a plan. */
  const mustSee = async (repo: string, workItem: string, accountId: string) => {
    const plan = (await store.read(repo)).plans.find((p) => p.workItem === workItem);
    if (!plan?.sample && plan?.ownerId !== accountId) await jira.getSummary(workItem);
  };

  /** Adds the reasons for a verdict, and whether the caller filed the plan. */
  const explained = async <P extends { workItem: string }>(repo: string, plans: P[], accountId: string) => {
    const board = prune(await store.read(repo), clock());
    const hidden = await jira.hiddenKeys(board);
    return plans.map((p) => {
      const plan = board.plans.find((other) => other.workItem === p.workItem);
      const reasons = plan?.status === 'active' ? assess(board, plan, clock()).findings.filter((f) => f.level !== 'clear') : [];
      return { ...p, filedByYou: plan?.ownerId === accountId, why: jira.redact(reasons.slice(0, 3).map((f) => f.brief), hidden) };
    });
  };

  return {
    async filePlan(input: Input, accountId: string): Promise<PlanReply> {
      const now = clock();
      const repo = normalizeRepo(input.repo);
      const workItem = normalizeWorkItem(input.workItem);
      const draft = {
        workItem,
        ownerId: accountId,
        files: parseFiles(input.files),
        changes: parseChanges(input.changes, now),
        reliesOn: parseReliesOn(input.reliesOn, now),
      };
      if (draft.files.length + draft.changes.length + draft.reliesOn.length === 0) {
        throw new AirspaceError('An empty plan protects nobody. List files, changes or reliesOn.');
      }
      const summary = await jira.getSummary(workItem);
      const { board, plan } = await guarded(repo, () => store.update(repo, (current) => {
        const filed = filePlan(current, { ...draft, summary }, now);
        const next = recordFiled(filed.board, filed.plan, now);
        return { board: next, result: { board: next, plan: filed.plan } };
      }));
      return reply(board, plan);
    },

    async checkPlan(input: Input): Promise<PlanReply> {
      const board = prune(await store.read(normalizeRepo(input.repo)), clock());
      const workItem = normalizeWorkItem(input.workItem);
      const plan = board.plans.find((p) => p.workItem === workItem);
      // Confirms the caller may see this work item. Sample items do not exist in Jira.
      if (!plan?.sample) await jira.getSummary(workItem);
      return reply(board, getPlan(board, workItem));
    },

    async listPlans(input: Input) {
      const board = prune(await store.read(normalizeRepo(input.repo)), clock());
      const hidden = await jira.hiddenKeys(board);
      const plans = board.plans
        .filter((p) => !hidden.has(p.workItem))
        .map((p) => ({ ...p, ownerId: undefined, verdict: assess(board, p, clock()).verdict }));
      const order = landingOrder(board, clock());
      const visible: LandingOrder = {
        steps: order.steps.filter((s) => !hidden.has(s.workItem)),
        circular: order.circular,
        undecided: order.undecided.filter((key) => !hidden.has(key)),
      };
      return jira.redact({ repo: board.repo, plans, hiddenPlans: board.plans.length - plans.length, agreements: board.agreements.map(publicAgreement), landingOrder: visible }, hidden);
    },

    /**
     * For the list-plans tool. People say "our repository" without a name, and an AI then makes one up.
     * So without a name, or with a wrong one, the answer covers the repositories that really have work.
     */
    async overview(input: Input, accountId: string) {
      const named = String(input.repo ?? '').trim();
      if (named) {
        const view = await this.listPlans({ repo: named });
        if (view.plans.length || view.hiddenPlans) return { ...view, plans: await explained(view.repo, view.plans, accountId) };
      }
      const boards = await Promise.all((await store.list()).map(async (repo) => prune(await store.read(repo), clock())));
      // Landed plans are kept for a week, but they are not work in progress.
      const busy = boards.filter((board) => board.plans.some((p) => p.status === 'active'));
      const repositories = await Promise.all(busy.slice(0, OVERVIEW).map(async ({ repo }) => {
        const view = await this.listPlans({ repo });
        const active = view.plans.filter((p) => p.status === 'active');
        return {
          repo,
          plans: (await explained(repo, active, accountId)).map(({ workItem, summary, verdict, changes, reliesOn, filedByYou, why }) => ({
            workItem,
            summary,
            verdict,
            // Said outright, because an AI that has to work out who changes and who relies gets it the wrong way round.
            changes: changes.map((c) => c.contract),
            reliesOn: reliesOn.map((r) => r.contract),
            filedByYou,
            why,
          })),
          hiddenPlans: busy.find((board) => board.repo === repo)!.plans.filter((p) => p.status === 'active').length - active.length,
          waitsForAPerson: view.agreements.filter((a) => a.status === 'proposed').map(({ contract, shape, proposedBy }) => ({ contract, shape, proposedBy })),
          landingOrder: view.landingOrder,
        };
      }));
      return {
        repositories,
        ...(busy.length > OVERVIEW ? { moreRepositories: busy.slice(OVERVIEW).map((board) => board.repo) } : {}),
        nextStep: `${named ? `There are no plans for ${cleanText(named, 100)}. ` : ''}${busy.length ? 'This is all work in progress, the latest repository first. Use only these repository names.' : 'No repository has work in progress.'}`,
      };
    },

    /** For the check-plan tool. Without a repository, it looks for the work item in all of them. */
    async findPlan(input: Input): Promise<PlanReply & { repo: string }> {
      const named = String(input.repo ?? '').trim();
      if (named) return { repo: normalizeRepo(named), ...(await this.checkPlan(input)) };
      const workItem = normalizeWorkItem(input.workItem);
      const found: { repo: string; plan: Plan }[] = [];
      for (const repo of await store.list()) {
        const plan = prune(await store.read(repo), clock()).plans.find((p) => p.workItem === workItem);
        if (plan) found.push({ repo, plan });
      }
      if (!found.some(({ plan }) => plan.sample)) await jira.getSummary(workItem);
      const active = found.filter(({ plan }) => plan.status === 'active');
      const matches = active.length ? active : found;
      if (!matches[0]) throw new AirspaceError(`${workItem} has no plan in any repository. An agent files one with file-plan.`);
      if (matches.length > 1) throw new AirspaceError(`${workItem} has a plan in ${matches.map((m) => m.repo).join(', ')}. Call check-plan again with one of these.`);
      return { repo: matches[0].repo, ...(await this.checkPlan({ repo: matches[0].repo, workItem })) };
    },

    /** For the Jira page: the same, plus what happened. Agents do not need the history, so they do not pay for it. */
    async board(input: Input) {
      const view = await this.listPlans(input);
      const stored = await store.read(normalizeRepo(input.repo));
      const hidden = await jira.hiddenKeys(stored);
      return { ...view, timeline: jira.redact((stored.events ?? []).filter((e) => !hidden.has(e.workItem)), hidden) };
    },

    async proposeAgreement(input: Input, accountId: string) {
      const now = clock();
      const workItem = normalizeWorkItem(input.workItem);
      const repo = normalizeRepo(input.repo);
      await mustSee(repo, workItem, accountId);
      const { board, agreement } = await guarded(repo, () => store.update(repo, (current) => {
        const proposed = proposeAgreement(
          current,
          {
            id: `agr-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
            workItem,
            ownerId: accountId,
            contract: normalizeContract(String(input.contract ?? '')),
            shape: cleanText(input.shape, LIMITS.text),
            note: cleanText(input.note, LIMITS.text),
          },
          now,
        );
        const { contract, parties } = proposed.agreement;
        const next = record(proposed.board, { at: now, type: 'proposed', workItem, contract, others: parties.filter((key) => key !== workItem) });
        return { board: next, result: { ...proposed, board: next } };
      }));
      return jira.redact(
        {
          agreement: publicAgreement(agreement),
          nextStep: 'A person must accept this in Jira, on the Airspace page. Then call check-plan again. Until then, work on parts that do not touch this contract.',
        },
        await jira.hiddenKeys(board),
      );
    },

    async finishPlan(input: Input, accountId: string): Promise<LandingReport & { nextStep: string }> {
      const now = clock();
      const workItem = normalizeWorkItem(input.workItem);
      const repo = normalizeRepo(input.repo);
      await mustSee(repo, workItem, accountId);
      const sentScan = input.scanned === true || String(input.actualChanges ?? '').trim() !== '';
      const { board, report } = await guarded(repo, () => store.update(repo, (current) => {
        const finished = finishPlan(
          current,
          { workItem, ownerId: accountId, ...(sentScan ? { actual: parseChanges(input.actualChanges, now) } : {}) },
          now,
        );
        const next = recordFinish(finished.board, workItem, finished.report, now);
        return { board: next, result: { ...finished, board: next } };
      }));
      const blockedBy = (...kinds: string[]) => report.items.some((i) => i.blocking && kinds.includes(i.result));
      const next = !report.landed
        ? blockedBy('broken', 'missing', 'undeclared')
          ? 'Not landed. Fix every blocking item, then call finish-plan again.'
          : blockedBy('outdated')
            ? 'Not landed. Other work has landed since you filed. Bring it into your branch, adapt and test, call file-plan again, then finish-plan. If you cannot update the branch, tell the user and stop.'
          : report.items.some((i) => i.blocking)
            ? 'Not landed yet. Your code may be fine, but it has to wait. Tell the user what it waits for, and stop.'
            : 'Not landed. The code breaks other work in progress. Read the hold, then propose an agreement or change the code.'
        : report.verified
          ? 'Landed. Other plans can now see what really changed.'
          : 'Landed, but not verified: no scan of the real code was sent, so Airspace only knows what was planned. Tell the user.';
      return jira.redact({ ...report, nextStep: next }, await jira.hiddenKeys(board));
    },

    /** Only the Jira screens call this, so a person decides it. For a plan whose agent gave up. */
    async withdraw(input: Input): Promise<{ withdrawn: string }> {
      const workItem = normalizeWorkItem(input.workItem);
      const repo = normalizeRepo(input.repo);
      const plan = (await store.read(repo)).plans.find((p) => p.workItem === workItem);
      // Asked first, so the answer never tells a stranger whether a plan exists.
      if (!plan?.sample && !(await jira.canEdit(workItem))) throw new AirspaceError(`You need edit permission on ${workItem} to withdraw its plan.`);
      return store.update(repo, (current) => {
        const now = clock();
        return { board: record(withdrawPlan(current, workItem, now), { at: now, type: 'withdrawn', workItem, others: [] }), result: { withdrawn: workItem } };
      });
    },

    /** Only the Jira screens call this. It is deliberately not an MCP tool. */
    async decide(input: Input, accountId: string): Promise<PublicAgreement> {
      const repo = normalizeRepo(input.repo);
      const id = cleanText(input.id, 60);
      const before = await store.read(repo);
      const target = before.agreements.find((a) => a.id === id);
      if (!target) throw new AirspaceError('There is nothing left to decide here. The work has landed or stopped, or a newer proposal replaced this one.');
      const real = target.parties.filter((key) => !before.plans.find((p) => p.workItem === key)?.sample);
      const allowed = real.length === 0 || (await Promise.all(real.map((key) => jira.canEdit(key)))).some(Boolean);
      if (!allowed) throw new AirspaceError('You need edit permission on one of the work items to decide this.');
      const decided = await store.update(repo, (current) => {
        const now = clock();
        const { board, agreement } = decideAgreement(current, { id, accept: input.accept === true, decidedBy: accountId }, now);
        const { contract, proposedBy, parties } = agreement;
        const event: TimelineEvent = { at: now, type: agreement.status === 'accepted' ? 'accepted' : 'rejected', workItem: proposedBy, contract, others: parties.filter((key) => key !== proposedBy) };
        const next = record(board, event);
        return { board: next, result: { board: next, agreement: publicAgreement(agreement) } };
      });
      return jira.redact(decided.agreement, await jira.hiddenKeys(decided.board));
    },
  };
}

function nextStep({ verdict, findings }: Assessment): string {
  if (verdict === 'hold') {
    return 'Stop before you touch the held contracts. Call propose-agreement with the exact new shape, or work on something else.';
  }
  if (verdict === 'caution') return 'You may start. Read each brief first and follow it.';
  return findings.length
    ? 'You may start. Build against the agreed shapes listed in the briefs.'
    : 'You may start. Nothing else is touching what you declared.';
}
