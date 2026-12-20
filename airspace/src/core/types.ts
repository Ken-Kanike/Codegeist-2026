/** Shared vocabulary. See docs/01-product-spec.md for the plain-English version. */

export type Verdict = 'clear' | 'caution' | 'hold';

export type ChangeKind = 'add' | 'signature' | 'rename' | 'remove' | 'behaviour';

/** `since` decides right of way: whoever declared first keeps it. */
export interface Change {
  contract: string;
  kind: ChangeKind;
  before?: string;
  after?: string;
  since: number;
}

export interface Reliance {
  contract: string;
  since: number;
}

export interface Plan {
  workItem: string;
  summary: string;
  ownerId: string;
  files: string[];
  changes: Change[];
  reliesOn: Reliance[];
  status: 'active' | 'landed';
  filedAt: number;
  updatedAt: number;
  expiresAt: number;
  landedAt?: number;
  /** Created by the "Load sample data" button, not by a real agent. */
  sample?: boolean;
}

export interface Agreement {
  id: string;
  contract: string;
  shape: string;
  note: string;
  proposedBy: string;
  parties: string[];
  status: 'proposed' | 'accepted' | 'rejected';
  createdAt: number;
  decidedBy?: string;
  decidedAt?: number;
}

/** Everything Airspace knows about one repository. Stored as one document. */
export interface Board {
  repo: string;
  plans: Plan[];
  agreements: Agreement[];
  /** Only for display. Boards stored before December 18, 2026 have none. */
  events?: TimelineEvent[];
}

/** One thing that happened. Holds no account id. */
export interface TimelineEvent {
  at: number;
  type: 'filed' | 'proposed' | 'accepted' | 'rejected' | 'refused' | 'landed' | 'withdrawn';
  workItem: string;
  /** Other work items this event is about. */
  others: string[];
  contract?: string;
  verdict?: Verdict;
  /** Why a landing was refused. */
  reason?: LandingItem['result'] | 'hold';
  shapes?: Shapes;
}

export type FindingType =
  | 'breaks-other'
  | 'broken-by-other'
  | 'both-change'
  | 'duplicate-add'
  | 'not-there-yet'
  | 'same-file'
  | 'possible-match';

export interface Finding {
  type: FindingType;
  level: Verdict;
  otherWorkItem: string;
  /** A contract id, or a file path when type is `same-file`. */
  subject: string;
  /** Short text an agent can act on. Contains quoted text from other plans. */
  brief: string;
  agreementId?: string;
}

export interface Assessment {
  verdict: Verdict;
  findings: Finding[];
}

export interface Shapes {
  agreed: string;
  actual: string;
}

export interface LandingItem {
  contract: string;
  result: 'kept' | 'broken' | 'missing' | 'undeclared' | 'waiting' | 'outdated';
  detail: string;
  blocking: boolean;
  /** Only when the result is `broken`: what was agreed, and what the scan found instead. */
  shapes?: Shapes;
}

export interface LandingReport {
  landed: boolean;
  /** False when the agent sent no scan of its real changes. */
  verified: boolean;
  items: LandingItem[];
  assessment: Assessment;
}

/** An error whose message is safe and useful to show to an agent or a person. */
export class AirspaceError extends Error {}
