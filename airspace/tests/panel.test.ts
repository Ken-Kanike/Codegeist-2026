import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('@forge/api', async () => (await import('./screen')).jira);
vi.mock('@forge/kvs', () => import('./kvs-stand-in'));
import { filePlan, proposeAgreementTool } from '../src/index';
import { open, site } from './screen';

const me = { principal: { accountId: 'me' } };
const repo = 'acme/pay';
const contract = (i: number) => `code:src/a.ts#f${i}`;
let panel: Awaited<ReturnType<typeof open>>;

beforeAll(async () => {
  for (let i = 1; i <= 5; i++) await filePlan({ repo, workItem: `OTH-${i}`, reliesOn: contract(i) }, me);
  const changes = [1, 2, 3, 4, 5].map((i) => `${contract(i)} | signature | f(a: A): void ==> f(a: B): void`).join('\n');
  await filePlan({ repo, workItem: 'PAY-2', changes }, me);
  await proposeAgreementTool({ repo, workItem: 'PAY-2', contract: contract(1), shape: 'f(a: B): void' }, me);
  panel = await open(() => import('../src/frontend/panel'), 'PAY-2');
}, 30_000);

describe('the work item panel', () => {
  it('shows the verdict, what to do, what lands first and at most three reasons', () => {
    const text = panel.text();
    expect(text).toContain('Hold | acme/pay | Stop before you touch the held contracts.');
    expect(text).toContain('Land this after OTH-1, OTH-2, OTH-3, OTH-4, OTH-5.');
    expect(text).toContain('Open the Airspace page to review the proposed agreement.');
    expect(text).toContain('OTH-3 relies on this today.');
    expect(text).not.toContain('OTH-4 relies on this today.');
    expect(text).toContain('and 2 more');
  });

  it('asks before it withdraws a plan, and needs permission', async () => {
    await panel.press('Withdraw plan');
    await panel.press('Keep it');
    expect(panel.text()).toContain('Hold');
    site.canEdit = false;
    await panel.press('Withdraw plan');
    await panel.press('Yes, withdraw');
    expect(panel.text()).toContain('You need edit permission on PAY-2');
    site.canEdit = true;
    await panel.press('Yes, withdraw');
    expect(panel.text()).toContain('No plan yet.');
    expect((await panel.backend('getBoard', { repo })).plans).toHaveLength(5);
  });
});
