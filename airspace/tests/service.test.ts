import { describe, expect, it } from 'vitest';
import { vi } from 'vitest';
vi.mock('@forge/api', () => ({ default: {}, route: String.raw }));
import { emptyBoard } from '../src/core/engine';
import { Board } from '../src/core/types';
import { redact } from '../src/jira';
import { SAMPLE_REPO, withSamplePlans } from '../src/sample';
import { JiraPort, createService } from '../src/service';
import type { BoardStore } from '../src/store';

const CALC = 'code:src/calc.ts#refund';
const repo = 'acme/payments';

function setup(options: { hidden?: string[]; canEdit?: boolean } = {}) {
  const boards = new Map<string, Board>();
  let time = 1000;
  const store: BoardStore = {
    read: async (r) => boards.get(r) ?? emptyBoard(r),
    list: async () => [...boards.keys()],
    all: async () => [...boards.keys()],
    update: async (r, change) => {
      const { board, result } = change(boards.get(r) ?? emptyBoard(r));
      boards.set(r, JSON.parse(JSON.stringify(board)));
      return result;
    },
  };
  const jira: JiraPort = {
    getSummary: async (key) => `Summary of ${key}`,
    canEdit: async () => options.canEdit ?? true,
    hiddenKeys: async () => new Set(options.hidden ?? []),
    redact,
  };
  return { boards, service: createService(store, jira, () => time++) };
}

describe('service', () => {
  it('runs the whole demo story', async () => {
    const { service } = setup();
    await service.filePlan({ repo, workItem: 'PAY-14', reliesOn: CALC }, 'ben');
    const held = await service.filePlan({ repo, workItem: 'PAY-12', changes: `${CALC} | signature | refund(a) ==> refund(o)` }, 'ana');
    expect(held.verdict).toBe('hold');
    const { agreement } = await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'refund(o)' }, 'ana');
    await service.decide({ repo, id: agreement.id, accept: true }, 'lead');
    expect((await service.checkPlan({ repo, workItem: 'PAY-12' })).verdict).toBe('clear');
    expect((await service.finishPlan({ repo, workItem: 'PAY-12', actualChanges: `${CALC} | signature | refund(o)` }, 'ana')).landed).toBe(true);
    expect((await service.finishPlan({ repo, workItem: 'PAY-14', scanned: true }, 'ben')).landed).toBe(true);
  });

  it('never reveals a work item the caller cannot see', async () => {
    const { service } = setup({ hidden: ['SEC-1'] });
    await service.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'a');
    const reply = await service.filePlan({ repo, workItem: 'PAY-12', changes: `${CALC} | remove` }, 'b');
    expect(reply.verdict).toBe('hold');
    expect(JSON.stringify(reply)).not.toContain('SEC-1');
    const list = await service.listPlans({ repo });
    expect(list.hiddenPlans).toBe(1);
    expect(JSON.stringify(list)).not.toContain('SEC-1');
  });

  it('covers all work when nobody names a repository', async () => {
    const { service } = setup();
    expect(await service.overview({}, 'ana')).toEqual({ repositories: [], nextStep: 'No repository has work in progress.' });
    await service.filePlan({ repo, workItem: 'PAY-14', reliesOn: CALC }, 'ben');
    await service.filePlan({ repo, workItem: 'PAY-12', changes: `${CALC} | signature | refund(a) ==> refund(o)` }, 'ana');
    await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'refund(o)' }, 'ana');
    await service.filePlan({ repo: 'acme/shop', workItem: 'SHOP-1', reliesOn: CALC }, 'ana');
    const all = await service.overview({}, 'ana');
    expect(all).toMatchObject({
      repositories: [
        {
          repo,
          plans: [
            { workItem: 'PAY-14', verdict: 'caution', changes: [], reliesOn: [CALC], filedByYou: false },
            { workItem: 'PAY-12', verdict: 'hold', changes: [CALC], reliesOn: [], filedByYou: true, why: [expect.stringMatching(/^PAY-14 relies on this today/)] },
          ],
          waitsForAPerson: [{ contract: CALC, shape: 'refund(o)', proposedBy: 'PAY-12' }],
          landingOrder: { undecided: ['PAY-14'] },
        },
        { repo: 'acme/shop', plans: [{ workItem: 'SHOP-1', verdict: 'clear', why: [] }] },
      ],
    });
    // A made-up name is corrected instead of being answered with "nothing in progress".
    const wrong = await service.overview({ repo: 'acme/platform-api' }, 'ana');
    expect(wrong).toEqual({ ...all, nextStep: expect.stringMatching(/^There are no plans for acme\/platform-api\. This is all/) });
    // With a right name, the full board and the reasons.
    expect(await service.overview({ repo }, 'ana')).toMatchObject({ repo, plans: [{ workItem: 'PAY-14' }, { workItem: 'PAY-12', filedByYou: true, why: [expect.any(String)] }] });
    // Landed work is not in progress. Asking for it by name still shows it.
    await service.finishPlan({ repo: 'acme/shop', workItem: 'SHOP-1', scanned: true }, 'ana');
    expect(await service.overview({}, 'ana')).toMatchObject({ repositories: [{ repo }] });
    expect(await service.overview({ repo: 'acme/shop' }, 'ana')).toMatchObject({ plans: [{ status: 'landed' }] });
  });

  it('describes eight repositories and names the rest', async () => {
    const { service } = setup();
    for (let i = 1; i <= 10; i++) await service.filePlan({ repo: `acme/r${i}`, workItem: `PAY-${i}`, reliesOn: CALC }, 'a');
    const all = await service.overview({}, 'a');
    expect(all).toMatchObject({ moreRepositories: ['acme/r9', 'acme/r10'] });
    expect('repositories' in all && all.repositories).toHaveLength(8);
  });

  it('counts hidden work in the overview, but never names it or who filed it', async () => {
    const { service } = setup({ hidden: ['SEC-1'] });
    await service.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'acct-ana');
    await service.filePlan({ repo, workItem: 'PAY-2', changes: `${CALC} | remove` }, 'acct-ben');
    for (const reply of [await service.overview({}, 'acct-ben'), await service.overview({ repo }, 'acct-ben'), await service.findPlan({ workItem: 'PAY-2' })]) {
      expect(JSON.stringify(reply)).toContain('a work item you cannot see relies on this');
      expect(JSON.stringify(reply)).not.toMatch(/SEC-1|acct-/);
    }
    expect(await service.overview({}, 'acct-ben')).toMatchObject({ repositories: [{ hiddenPlans: 1 }] });
  });

  it('finds a work item without a repository', async () => {
    const { service } = setup();
    await expect(service.findPlan({ workItem: 'PAY-1' })).rejects.toThrow('PAY-1 has no plan in any repository');
    await service.filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, 'a');
    expect(await service.findPlan({ workItem: 'PAY-1' })).toMatchObject({ repo, workItem: 'PAY-1', verdict: 'clear' });
    expect(await service.findPlan({ workItem: 'PAY-1', repo })).toMatchObject({ repo, workItem: 'PAY-1' });
    await service.filePlan({ repo: 'acme/shop', workItem: 'PAY-1', reliesOn: CALC }, 'a');
    await expect(service.findPlan({ workItem: 'PAY-1' })).rejects.toThrow('PAY-1 has a plan in acme/payments, acme/shop');
    // Only one of them is still active, so that one is meant.
    await service.finishPlan({ repo, workItem: 'PAY-1', scanned: true }, 'a');
    expect(await service.findPlan({ workItem: 'PAY-1' })).toMatchObject({ repo: 'acme/shop', status: 'active' });
  });

  it('never returns account ids', async () => {
    const { service, boards } = setup();
    const replies: unknown[] = [];
    replies.push(await service.filePlan({ repo, workItem: 'PAY-14', reliesOn: CALC }, 'acct-ben'));
    replies.push(await service.filePlan({ repo, workItem: 'PAY-12', changes: `${CALC} | signature | refund(a) ==> refund(o)` }, 'acct-ana'));
    const proposed = await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'refund(o)' }, 'acct-ana');
    replies.push(proposed);
    replies.push(await service.decide({ repo, id: proposed.agreement.id, accept: true }, 'acct-lead'));
    replies.push(await service.checkPlan({ repo, workItem: 'PAY-12' }));
    replies.push(await service.listPlans({ repo }));
    replies.push(await service.finishPlan({ repo, workItem: 'PAY-14', scanned: true }, 'acct-ben'));
    expect(JSON.stringify(replies)).not.toContain('acct-');
    // The record of who decided is still kept.
    expect(boards.get(repo)?.agreements[0]?.decidedBy).toBe('acct-lead');
  });

  it('needs edit permission to decide', async () => {
    const { service } = setup({ canEdit: false });
    await service.filePlan({ repo, workItem: 'PAY-14', reliesOn: CALC }, 'a');
    await service.filePlan({ repo, workItem: 'PAY-12', changes: `${CALC} | remove` }, 'a');
    const { agreement } = await service.proposeAgreement({ repo, workItem: 'PAY-12', contract: CALC, shape: 'x()' }, 'a');
    await expect(service.decide({ repo, id: agreement.id, accept: true }, 'a')).rejects.toThrow(/permission/);
  });

  it('lets only someone who can edit the work item withdraw its plan', async () => {
    const stranger = setup({ canEdit: false });
    await stranger.service.filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, 'a');
    await expect(stranger.service.withdraw({ repo, workItem: 'PAY-1' })).rejects.toThrow(/edit permission/);
    const { service } = setup();
    await service.filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, 'a');
    expect(await service.withdraw({ repo, workItem: 'PAY-1' })).toEqual({ withdrawn: 'PAY-1' });
    expect((await service.listPlans({ repo })).plans).toEqual([]);
  });

  it('says so when a plan lands without a scan', async () => {
    const { service } = setup();
    await service.filePlan({ repo, workItem: 'PAY-1', changes: `${CALC} | signature | refund(a) ==> refund(o)` }, 'a');
    const report = await service.finishPlan({ repo, workItem: 'PAY-1' }, 'a');
    expect(report).toMatchObject({ landed: true, verified: false });
    expect(report.nextStep).toMatch(/not verified/);
  });

  it('says when a plan has landed', async () => {
    const { service } = setup();
    const filed = await service.filePlan({ repo, workItem: 'PAY-1', changes: `${CALC} | signature | refund(a) ==> refund(o)` }, 'a');
    expect(filed.status).toBe('active');
    await service.finishPlan({ repo, workItem: 'PAY-1', actualChanges: `${CALC} | signature | refund(o)` }, 'a');
    const reply = await service.checkPlan({ repo, workItem: 'PAY-1' });
    expect(reply).toMatchObject({ status: 'landed', nextStep: expect.stringMatching(/has landed/) });
  });

  it('rejects an empty plan', async () => {
    await expect(setup().service.filePlan({ repo, workItem: 'PAY-1' }, 'a')).rejects.toThrow(/empty plan/);
  });

  it('loads sample data that shows a hold', async () => {
    const { service, boards } = setup();
    boards.set(SAMPLE_REPO, withSamplePlans(emptyBoard(SAMPLE_REPO), 'me', 1000));
    const { plans } = await service.listPlans({ repo: SAMPLE_REPO });
    expect(plans.map((p) => [p.workItem, p.verdict])).toEqual([['SAMPLE-14', 'caution'], ['SAMPLE-12', 'hold']]);
  });
});
