import { describe, expect, it, vi } from 'vitest';
vi.mock('@forge/api', () => ({ default: {}, route: String.raw }));
import { emptyBoard } from '../src/core/engine';
import { AirspaceError, Board } from '../src/core/types';
import { redact } from '../src/jira';
import { JiraPort, createService } from '../src/service';
import type { BoardStore } from '../src/store';

const CALC = 'code:src/calc.ts#refund';
const repo = 'acme/payments';
const CHANGE = `${CALC} | signature | refund(a: number) ==> refund(o: Options)`;

/** One board, and a second person who cannot see SEC-1. */
function twoPeople() {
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
  const person = (hidden: string[]) => {
    const jira: JiraPort = {
      getSummary: async (key) => {
        if (hidden.includes(key)) throw new AirspaceError(`${key} does not exist, or you cannot see it.`);
        return `Summary of ${key}`;
      },
      canEdit: async (key) => !hidden.includes(key),
      hiddenKeys: async () => new Set(hidden),
      redact,
    };
    return createService(store, jira, () => time++);
  };
  return { insider: person([]), stranger: person(['SEC-1']) };
}
const failure = (run: Promise<unknown>) => run.then(() => 'no error', (e: Error) => e.message);

describe('errors keep hidden work hidden', () => {
  it('does not name hidden work that has landed', async () => {
    const { insider, stranger } = twoPeople();
    await insider.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'ana');
    await stranger.filePlan({ repo, workItem: 'PAY-2', changes: CHANGE }, 'ben');
    await insider.finishPlan({ repo, workItem: 'SEC-1', scanned: true }, 'ana');
    const message = await failure(stranger.proposeAgreement({ repo, workItem: 'PAY-2', contract: CALC, shape: 'refund(o: Options)' }, 'ben'));
    expect(message).toMatch(/has landed code/);
    expect(message).not.toContain('SEC-1');
  });

  it('gives a stranger the same answer with and without a plan', async () => {
    const { insider, stranger } = twoPeople();
    const ask = async () => [
      await failure(stranger.finishPlan({ repo, workItem: 'SEC-1', scanned: true }, 'ben')),
      await failure(stranger.proposeAgreement({ repo, workItem: 'SEC-1', contract: CALC, shape: 'x()' }, 'ben')),
      await failure(stranger.checkPlan({ repo, workItem: 'SEC-1' })),
      await failure(stranger.withdraw({ repo, workItem: 'SEC-1' })),
      await failure(stranger.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'ben')),
    ];
    const before = await ask();
    await insider.filePlan({ repo, workItem: 'SEC-1', reliesOn: CALC }, 'ana');
    expect(await ask()).toEqual(before);
  });
});
