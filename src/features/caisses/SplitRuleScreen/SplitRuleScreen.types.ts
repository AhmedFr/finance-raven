import type { Envelope, SplitLine } from "../../../domain/caisses";

export interface ShareDraft {
  envelopeId: string;
  percent: string;
  capAtGoal: boolean;
}

export interface RuleDraft {
  reserveEnvelopeId: string;
  reservePercent: string;
  fixedEnvelopeId: string;
  fixedAmount: string;
  shares: ShareDraft[];
  trackFrom: string;
}

export interface ExampleLine {
  envelopeId: string;
  label: string;
  amount: number;
  capped: boolean;
  step: SplitLine["step"];
}

export interface ExampleResult {
  lines: ExampleLine[];
  unallocated: number;
}

export interface SplitRuleEditorInput {
  envelopes: Envelope[];
  balances: Record<string, number>;
  trackFrom: string | null;
}
