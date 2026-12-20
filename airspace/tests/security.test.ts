import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Jira as three people see it. Everything else is the real backend, from the tool call to the stored board. */
const jira = vi.hoisted(() => ({ down: false, hidden: new Set<string>() }));
vi.mock('@forge/kvs', () => import('./kvs-stand-in'));
vi.mock('@forge/resolver', () => ({ default: class { define() {} getDefinitions() { return {}; } } }));
vi.mock('@forge/api', () => {
  const route = (parts: TemplateStringsArray, ...values: unknown[]) => String.raw(parts, ...values.map((v) => encodeURIComponent(String(v))));
  const answer = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });
  const requestJira = async (url: string, options?: { body: string }) => {
    if (jira.down) return answer(503, {});
    if (url.includes('bulkfetch')) {
      const keys: string[] = JSON.parse(options!.body).issueIdsOrKeys;
      return answer(200, { issues: keys.filter((key) => !jira.hidden.has(key)).map((key) => ({ key })) });
    }
    const key = /(?:issue\/|issueKey=)([A-Z]+-\d+)/.exec(url)![1]!;
    if (url.includes('mypermissions')) return answer(200, { permissions: { EDIT_ISSUES: { havePermission: !jira.hidden.has(key) } } });
    return jira.hidden.has(key) ? answer(404, {}) : answer(200, { fields: { summary: `Summary of ${key}` } });
  };
  return { default: { asUser: () => ({ requestJira }) }, route, privacy: {} };
});
import { checkPlan, filePlan, finishPlan, listPlans, proposeAgreementTool } from '../src/index';
import { canEdit, hiddenKeys } from '../src/jira';
import { forgeStore } from '../src/store';
import { db } from './kvs-stand-in';

const CALC = 'code:src/calc.ts#refund';
const repo = 'acme/payments';
const CHANGE = `${CALC} | signature | refund(a: number) ==> refund(o: Options)`;
const ana = { principal: { accountId: 'ana' } };
const ben = { principal: { accountId: 'ben' } };

beforeEach(() => { db.clear(); jira.down = false; jira.hidden = new Set(); });

describe('who you are', () => {
  it('comes from Atlassian, never from the tool input', async () => {
    const claim = { accountId: 'ana', ownerId: 'ana', principal: { accountId: 'ana' } };
    await filePlan({ ...claim, repo, workItem: 'PAY-1', reliesOn: CALC }, ben);
    expect((await forgeStore.read(repo)).plans[0]?.ownerId).toBe('ben');
    for (const context of [undefined, {}, { principal: {} }]) {
      for (const tool of [filePlan, checkPlan, listPlans, proposeAgreementTool, finishPlan]) {
        expect(await tool({ ...claim, repo, workItem: 'PAY-1' }, context)).toEqual({ error: expect.stringMatching(/could not tell who you are/) });
      }
    }
  });

  it('decides whose plan you can touch', async () => {
    await filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, ana);
    await filePlan({ repo, workItem: 'PAY-2', changes: CHANGE }, ana);
    const refused = { error: expect.stringMatching(/filed by someone else|Only the person who filed the plan/) };
    expect(await filePlan({ repo, workItem: 'PAY-1', files: 'a.ts' }, ben)).toEqual(refused);
    expect(await finishPlan({ repo, workItem: 'PAY-1', scanned: true }, ben)).toEqual(refused);
    expect(await proposeAgreementTool({ repo, workItem: 'PAY-2', contract: CALC, shape: 'refund(o: Options)' }, ben)).toEqual(refused);
    expect((await forgeStore.read(repo))).toMatchObject({ plans: [{ status: 'active' }, { status: 'active' }], agreements: [] });
  });
});

describe('when Jira does not answer', () => {
  it('hides everything and allows nothing', async () => {
    await filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, ana);
    await filePlan({ repo, workItem: 'PAY-2', changes: CHANGE }, ana);
    jira.down = true;
    expect(await hiddenKeys(await forgeStore.read(repo))).toEqual(new Set(['PAY-1', 'PAY-2']));
    expect(await canEdit('PAY-1')).toBe(false);
    expect(JSON.stringify(await listPlans({ repo }, ana))).not.toMatch(/PAY-/);
    expect(JSON.stringify(await listPlans({}, ana))).not.toMatch(/PAY-/);
    expect(await filePlan({ repo, workItem: 'PAY-3', reliesOn: CALC }, ana)).toEqual({ error: expect.stringMatching(/internal problem/) });
  });
});

describe('work you cannot see', () => {
  it('appears nowhere in a list, also not in the landing order', async () => {
    await filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, ana);
    await filePlan({ repo, workItem: 'PAY-2', changes: CHANGE }, ana);
    jira.hidden.add('SEC-1');
    const list = await listPlans({ repo }, ben);
    expect(list).toMatchObject({ hiddenPlans: 1, plans: [{ workItem: 'PAY-2' }], landingOrder: { steps: [{ workItem: 'PAY-2', after: ['a work item you cannot see'] }] } });
    expect((list as { landingOrder: { steps: unknown[] } }).landingOrder.steps).toHaveLength(1);
    expect(JSON.stringify([list, await listPlans({}, ben), await checkPlan({ workItem: 'PAY-2' }, ben)])).not.toMatch(/SEC-1|ana/);
  });

  it('cannot be reached by writing a path into a work item key or a repository', async () => {
    for (const workItem of ['../myself', 'PAY-1/../../user', 'PAY-1?expand=all', 'PAY-1 OR 1=1', '']) {
      expect(await checkPlan({ repo, workItem }, ben)).toEqual({ error: expect.stringMatching(/must be a Jira key/) });
    }
    for (const bad of ['a b', '../x', 'board:acme#payments', 'a/<script>']) {
      const reply = await listPlans({ repo: bad }, ben);
      expect(JSON.stringify(reply)).toMatch(/must look like|no plans for|No repository/i);
    }
  });
});
