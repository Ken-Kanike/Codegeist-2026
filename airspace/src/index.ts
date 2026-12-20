import { privacy } from '@forge/api';
import Resolver from '@forge/resolver';
import { AirspaceError } from './core/types';
import { proposeAgreement, prune } from './core/engine';
import { record } from './core/timeline';
import * as jira from './jira';
import { weeklyPrivacy } from './privacy';
import { SAMPLE_REPO, withSamplePlans } from './sample';
import { createService } from './service';
import { forgeStore } from './store';

const service = createService(forgeStore, jira);

type Payload = Record<string, unknown>;
type Context = { accountId?: string; principal?: { accountId?: string } };

/** Identity always comes from Forge, never from tool inputs, which an AI may invent. */
function accountOf(context: Context | undefined): string {
  const id = context?.principal?.accountId ?? context?.accountId;
  if (!id) throw new AirspaceError('Airspace could not tell who you are. Sign in again and retry.');
  return id;
}

/** Expected problems become readable replies. Unexpected ones are logged without user data. */
function tool(run: (payload: Payload, accountId: string) => Promise<unknown>) {
  return async (payload: Payload, context?: Context) => {
    try {
      return await run(payload, accountOf(context));
    } catch (error) {
      if (error instanceof AirspaceError) return { error: error.message };
      console.error('Unexpected failure', error instanceof Error ? error.message : 'unknown');
      return { error: 'Airspace hit an internal problem. Try again. If it repeats, continue carefully without it.' };
    }
  };
}

// MCP tools and Rovo agent actions.
export const filePlan = tool((p, who) => service.filePlan(p, who));
export const checkPlan = tool((p) => service.findPlan(p));
export const listPlans = tool((p, who) => service.overview(p, who));
export const proposeAgreementTool = tool((p, who) => service.proposeAgreement(p, who));
export const finishPlan = tool((p, who) => service.finishPlan(p, who));

// Jira screens. docs/04-frontend-guide.md describes each call and its reply.
const resolver = new Resolver();
const screen = (name: string, run: (payload: Payload, accountId: string) => Promise<unknown>) =>
  resolver.define(name, ({ payload, context }) => tool(run)(payload ?? {}, context as Context));

screen('listRepos', async () => forgeStore.list());
screen('getBoard', (p) => service.board(p));
screen('getPlan', (p) => service.checkPlan(p));
screen('decideAgreement', (p, who) => service.decide(p, who));
screen('withdrawPlan', (p) => service.withdraw(p));
screen('loadSample', async (_p, who) => {
  const now = Date.now();
  await forgeStore.update(SAMPLE_REPO, (board) => {
    const ready = withSamplePlans(prune(board, now), who, now);
    const { board: next } = proposeAgreement(
      ready,
      {
        id: `agr-sample-${now.toString(36)}`,
        workItem: 'SAMPLE-12',
        ownerId: who,
        contract: 'code:src/refunds/calc.ts#calculateRefund',
        shape: 'calculateRefund(order: Order, options: RefundOptions): number',
        note: 'RefundOptions is { amount: number; reason: string }',
      },
      now,
    );
    const named = { workItem: 'SAMPLE-12', others: ['SAMPLE-14'], contract: 'code:src/refunds/calc.ts#calculateRefund' };
    return { board: record(next, { at: now, type: 'proposed', ...named }), result: null };
  });
  return service.board({ repo: SAMPLE_REPO });
});

// Once a week, without a user. Logs numbers only, never an account id.
export const reportAccounts = async () => {
  try {
    const { reported, erased } = await weeklyPrivacy(forgeStore, (accounts) => privacy.reportPersonalData(accounts));
    console.log(`Privacy report: ${reported} accounts reported, ${erased} erased`);
  } catch (error) {
    const { status, message } = error as { status?: number; message?: string };
    console.error('Privacy report failed', status ?? message ?? 'unknown');
  }
};

export const resolve = resolver.getDefinitions();
