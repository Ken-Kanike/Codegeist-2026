/**
 * Runs a real screen against the real backend. Only Jira, Forge storage and the browser around the screen are replaced.
 * Use one test file per screen, because a screen connects to the browser once.
 */
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export const site = { hidden: new Set<string>(), canEdit: true, broken: new Set<string>(), account: 'me', rovo: [] as { agentKey?: string; prompt?: string }[] };

/** Answers the three Jira calls the app makes. */
export const jira = {
  default: {
    asUser: () => ({
      requestJira: async (path: string, options?: { body: string }) => {
        const reply = (value: unknown, status = 200) => ({ ok: status === 200, status, json: async () => value });
        if (path.includes('/mypermissions')) return reply({ permissions: { EDIT_ISSUES: { havePermission: site.canEdit } } });
        if (path.includes('/bulkfetch')) return reply({ issues: JSON.parse(options!.body).issueIdsOrKeys.filter((k: string) => !site.hidden.has(k)).map((key: string) => ({ key })) });
        const key = /issue\/([^?]+)/.exec(path)![1]!;
        return site.hidden.has(key) ? reply({}, 404) : reply({ fields: { summary: `Summary of ${key}` } });
      },
    }),
  },
  route: String.raw,
};

export async function open(load: () => Promise<unknown>, workItem?: string) {
  const { resolve } = (await import('../src/index')) as Any;
  const backend = (functionKey: string, payload: unknown = {}): Promise<Any> => resolve({ call: { functionKey, payload }, context: {} }, { principal: { accountId: site.account } });
  const frames: { text: string; disabled: number }[] = [];
  let doc: Any;

  /** The screen as a plain tree, including parts that are passed as properties, such as table cells. */
  const tree = (n: Any): Any[] => {
    if (n === null || n === undefined || typeof n === 'boolean' || typeof n === 'function') return [];
    if (typeof n === 'string' || typeof n === 'number') return [{ type: 'String', props: { text: String(n) }, kids: [] }];
    if (Array.isArray(n)) return n.flatMap(tree);
    if (n.$$typeof && typeof n.type === 'function') return tree(n.type(n.props));
    if (n.$$typeof && typeof n.type !== 'string') return tree(n.props.children);
    const { props } = n;
    const slots = [props.primaryAction, props.secondaryAction, ...(props.rows ?? []).flatMap((r: Any) => r.cells.map((c: Any) => c.content))];
    return [{ type: n.type, props, kids: [...slots, ...(n.$$typeof ? [props.children] : n.children)].flatMap(tree) }];
  };
  const all = (nodes: Any[]): Any[] => nodes.flatMap((n) => [n, ...all(n.kids)]);
  const textOf = (nodes: Any[]) =>
    all(nodes).flatMap((n) => (n.type === 'String' ? [n.props.text] : ['title', 'header', 'description', 'text'].map((k) => n.props[k]).filter((v) => typeof v === 'string'))).join(' | ');
  const buttons = () => all(tree(doc)).filter((n) => /Button$/.test(n.type));

  Object.assign(globalThis, {
    self: globalThis,
    __bridge: {
      callBridge: async (command: string, data: Any) => {
        if (command === 'reconcile') {
          doc = data.forgeDoc;
          frames.push({ text: textOf(tree(doc)), disabled: buttons().filter((b) => b.props.isDisabled).length });
        }
        if (command === 'isRovoEnabled') return true;
        if (command === 'openRovo') return void site.rovo.push(data);
        if (command === 'getContext') return { extension: { issue: { key: workItem } } };
        if (command === 'invoke') {
          await new Promise((r) => setTimeout(r, 5));
          if (site.broken.has(data.functionKey)) return { error: 'Airspace hit an internal problem.' };
          return JSON.parse(JSON.stringify(await backend(data.functionKey, data.payload)));
        }
        return undefined;
      },
    },
  });
  await load();
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  /** Waits a given time, or until the screen has loaded and stayed the same for a moment. A busy computer may need longer. */
  const settle = async (ms?: number) => {
    if (ms) return void (await pause(ms));
    for (let quiet = 0, seen = -1, tries = 0; quiet < 4 && tries < 160; tries++) {
      await pause(50);
      quiet = frames.length === seen && !/Loading/.test(textOf(tree(doc))) ? quiet + 1 : 0;
      seen = frames.length;
    }
  };
  await settle();
  return {
    backend, frames, settle,
    text: () => textOf(tree(doc)),
    press: async (label: string) => {
      const button = buttons().find((b) => textOf([b]) === label);
      if (!button) throw new Error(`No button "${label}" in: ${textOf(tree(doc))}`);
      if (button.props.isDisabled) throw new Error(`"${label}" is disabled.`);
      await button.props.onClick();
      await settle();
    },
  };
}
