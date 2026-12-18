import { LIMITS, cleanText, normalizeContract, normalizeRepo, normalizeWorkItem, parseChanges, parseFiles, parseReliesOn } from './core/contracts';
import { assess, decideAgreement, filePlan, finishPlan, getPlan, proposeAgreement, prune } from './core/engine';
import { Agreement, AirspaceError, Assessment, Board, LandingReport, Plan } from './core/types';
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
}

/** What callers get. Who decided is stored, but account ids never leave the backend. */
export type PublicAgreement = Omit<Agreement, 'decidedBy'>;
const publicAgreement = ({ decidedBy: _, ...rest }: Agreement): PublicAgreement => rest;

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
      },
      await jira.hiddenKeys(board),
    );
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
      const { board, plan } = await store.update(repo, (current) => {
        const filed = filePlan(current, { ...draft, summary }, now);
        return { board: filed.board, result: filed };
      });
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
      return jira.redact({ repo: board.repo, plans, hiddenPlans: hidden.size, agreements: board.agreements.map(publicAgreement) }, hidden);
    },

    async proposeAgreement(input: Input, accountId: string) {
      const now = clock();
      const workItem = normalizeWorkItem(input.workItem);
      const { board, agreement } = await store.update(normalizeRepo(input.repo), (current) => {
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
        return { board: proposed.board, result: proposed };
      });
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
      const sentScan = input.scanned === true || String(input.actualChanges ?? '').trim() !== '';
      const { board, report } = await store.update(normalizeRepo(input.repo), (current) => {
        const finished = finishPlan(
          current,
          { workItem, ownerId: accountId, ...(sentScan ? { actual: parseChanges(input.actualChanges, now) } : {}) },
          now,
        );
        return { board: finished.board, result: finished };
      });
      const next = !report.landed
        ? 'Not landed. Fix every blocking item, then call finish-plan again.'
        : report.verified
          ? 'Landed. Other plans can now see what really changed.'
          : 'Landed, but not verified: no scan of the real code was sent, so Airspace only knows what was planned. Tell the user.';
      return jira.redact({ ...report, nextStep: next }, await jira.hiddenKeys(board));
    },

    /** Only the Jira screens call this. It is deliberately not an MCP tool. */
    async decide(input: Input, accountId: string): Promise<PublicAgreement> {
      const repo = normalizeRepo(input.repo);
      const id = cleanText(input.id, 60);
      const before = await store.read(repo);
      const target = before.agreements.find((a) => a.id === id);
      if (!target) throw new AirspaceError('This agreement no longer exists.');
      const real = target.parties.filter((key) => !before.plans.find((p) => p.workItem === key)?.sample);
      const allowed = real.length === 0 || (await Promise.all(real.map((key) => jira.canEdit(key)))).some(Boolean);
      if (!allowed) throw new AirspaceError('You need edit permission on one of the work items to decide this.');
      return store.update(repo, (current) => {
        const decided = decideAgreement(current, { id, accept: input.accept === true, decidedBy: accountId }, clock());
        return { board: decided.board, result: publicAgreement(decided.agreement) };
      });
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
