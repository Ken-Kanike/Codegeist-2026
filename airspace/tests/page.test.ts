import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('@forge/api', async () => (await import('./screen')).jira);
vi.mock('@forge/kvs', () => import('./kvs-stand-in'));
import { filePlan, finishPlan, proposeAgreementTool } from '../src/index';
import { db } from './kvs-stand-in';
import { open, site } from './screen';

const CALC = 'code:src/calc.ts#total';
const me = { principal: { accountId: 'me' } };
let page: Awaited<ReturnType<typeof open>>;
/** Lets 15 seconds pass and returns everything the screen showed meanwhile. */
const refresh = async (ms?: number) => {
  const from = page.frames.length;
  vi.advanceTimersByTime(15_000);
  await page.settle(ms);
  return page.frames.slice(from);
};

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  page = await open(() => import('../src/frontend/page'));
}, 30_000);

describe('the Airspace page', () => {
  it('explains itself when there is nothing yet', () => {
    expect(page.text()).toContain('No work in progress yet');
  });

  it('shows the clash, the reason, the agreement and who waits for a person', async () => {
    await page.press('Load sample data');
    const text = page.text();
    expect(text).toContain('Sample data | Give me a summary | Load sample data | Refresh | 2 | In progress | 1 | On hold | 1 | Agreement needed');
    expect(text).toContain('SAMPLE-14 relies on this today.');
    expect(text).toContain('calculateRefund(order: Order, amount: number): number');
    expect(text).toContain('Landing order | Step 1 | SAMPLE-14 | Step 2 | SAMPLE-12 |  after SAMPLE-14');
    expect(text).toContain('Waiting for someone to press Accept or Reject: SAMPLE-14');
  });

  it('shows what happened, newest first', () => {
    expect(page.text()).toContain('What happened');
    const story = page.text().slice(page.text().indexOf('What happened'));
    expect(story).toMatch(/Proposal \| SAMPLE-12 \|  proposed a new shape for calculateRefund.*Hold \| SAMPLE-12 \|  filed a plan\. It touches calculateRefund, and so does SAMPLE-14\..*Clear \| SAMPLE-14 \|  filed a plan\. Nothing in the way\./);
  });

  it('opens Rovo with our agent and a question that names the repository', async () => {
    for (const label of ['Ask Rovo why', 'Help me decide', 'Give me a summary']) await page.press(label);
    expect(site.rovo).toHaveLength(3);
    for (const { agentKey, prompt } of site.rovo) {
      expect(agentKey).toBe('airspace-controller');
      expect(prompt).toContain('sample/payments');
    }
    expect(site.rovo[0]!.prompt).toContain('SAMPLE-12');
  });

  it('refreshes by itself without a flicker', async () => {
    const frames = await refresh();
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.filter((f) => f.text.includes('Loading reason') || f.disabled)).toEqual([]);
  });

  it('accepts while a refresh is running, turns everything clear and puts the change first', async () => {
    await refresh(2);
    await page.press('Accept');
    expect(page.text()).toContain('Agreement accepted.');
    expect(page.text()).toContain('2 | In progress | 0 | On hold | 0 | Agreements needed');
    expect(page.text()).toContain('Step 1 | SAMPLE-12 | Step 2 | SAMPLE-14 |  after SAMPLE-12');
    await refresh();
    expect(page.text()).toContain('Agreement accepted.');
    expect(page.text()).toContain('may go ahead: a person accepted the new shape of calculateRefund.');
  });

  it('keeps the board and says so when a refresh fails, then recovers', async () => {
    site.broken.add('getBoard');
    await refresh();
    expect(page.text()).toContain('could not refresh');
    expect(page.text()).toContain('SAMPLE-12');
    site.broken.clear();
    await refresh();
    expect(page.text()).not.toContain('could not refresh');
  });

  it('shows the agreed and the real shape when a landing is refused', async () => {
    db.clear();
    const repo = 'acme/pay';
    await filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, me);
    await filePlan({ repo, workItem: 'PAY-2', changes: `${CALC} | signature | total(a: A): void ==> total(a: B): void` }, me);
    await proposeAgreementTool({ repo, workItem: 'PAY-2', contract: CALC, shape: 'total(a: B): void' }, me);
    await page.press('Refresh');
    await page.press('Accept');
    await finishPlan({ repo, workItem: 'PAY-2', actualChanges: `${CALC} | signature | total(a: A): void ==> total(a: C): void` }, me);
    await page.press('Refresh');
    expect(page.text()).toContain('The code does not match the agreed shape');
    expect(page.text()).toContain('Agreed | total(a: B): void | Found in the code | total(a: C): void');
  });

  it('never shows a hidden work item, and explains a refusal', async () => {
    db.clear();
    const repo = 'acme/pay';
    await filePlan({ repo, workItem: 'SEC-9', reliesOn: CALC }, me);
    await filePlan({ repo, workItem: 'PAY-1', reliesOn: CALC }, me);
    await filePlan({ repo, workItem: 'PAY-2', changes: `${CALC} | signature | total(a: A): void ==> total(a: B): void` }, me);
    await proposeAgreementTool({ repo, workItem: 'PAY-2', contract: CALC, shape: 'total(a: B): void' }, me);
    site.hidden.add('SEC-9');
    await page.press('Refresh');
    expect(page.text()).toContain('1 more you do not have permission to see.');
    expect(page.text()).toContain('after PAY-1, a work item you cannot see');
    expect(page.text()).not.toContain('SEC-9');
    expect(page.text()).toContain('Also involved: a work item you cannot see');
    site.canEdit = false;
    await page.press('Accept');
    expect(page.text()).toContain('You need edit permission');
    expect(page.text()).toContain('PAY-2');
  });
});
