import React, { useEffect, useState } from 'react';
import { rovo } from '@forge/bridge';
import { Button } from '@forge/react';

// Both must match the rovo:agent module in manifest.yml.
const AGENT = { type: 'forge', agentName: 'Airspace Controller', agentKey: 'airspace-controller' } as const;

/** Asked once per page. A site without Rovo shows no button at all. */
let enabled: Promise<boolean> | undefined;
const isEnabled = () => (enabled ??= rovo.isEnabled().then(Boolean, () => false));

/** Opens the chat with our agent and a question. Rovo explains. It never decides. */
export function AskRovo({ children, prompt }: { children: string; prompt: string }) {
  const [state, setState] = useState<'off' | 'ready' | 'failed'>('off');
  useEffect(() => {
    let cancelled = false;
    void isEnabled().then((on) => { if (!cancelled && on) setState('ready'); });
    return () => { cancelled = true; };
  }, []);
  if (state === 'off') return null;
  return (
    <Button
      appearance="subtle"
      iconBefore="comment"
      onClick={() => void rovo.open({ ...AGENT, prompt }).then(() => setState('ready'), () => setState('failed'))}
    >
      {state === 'failed' ? 'Rovo did not open. Try again' : children}
    </Button>
  );
}
