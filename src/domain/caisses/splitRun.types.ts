import type { Envelope, SplitRule } from "./caisses.types";

export interface SplitRunReceipt {
  date: string;
  eur: number;
}

export interface SplitRunInput {
  receipts: SplitRunReceipt[];
  rule: SplitRule;
  envelopes: Envelope[];
  balances: Record<string, number>;
}

export interface SplitRunStep {
  date: string;
  gross: number;
  amounts: Record<string, number>;
  unallocated: number;
  balances: Record<string, number>;
}

export interface SplitRun {
  steps: SplitRunStep[];
  balances: Record<string, number>;
  given: Record<string, number>;
  goalDates: Record<string, string | null>;
}

export interface GoalForecast {
  run: SplitRun;
  hasProjections: boolean;
  until: string;
}
