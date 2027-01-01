import type { CaissesData, Envelope } from "../caisses/caisses.types";
import type { Forecast, ReserveSuggestion, YearRevenue } from "../forecast/forecast.types";
import type { FxCaseId } from "../fx/quotes.types";

export type PlanMonthState = "past" | "current" | "future";
export type LivingBasis = "real" | "budget";

export interface PlanCaisseMonth {
  added: number;
  balance: number;
}

export interface PlanMonth {
  monthIndex: number;
  state: PlanMonthState;
  receipts: YearRevenue;
  reserve: number;
  living: { amount: number; basis: LivingBasis };
  remaining: number;
  caisses: Record<string, PlanCaisseMonth>;
  unallocated: number;
}

export interface PlanGoal {
  envelopeId: string;
  label: string;
  goal: number;
  reachedMonthIndex: number | null;
  alreadyReached: boolean;
}

export interface PlanTotals {
  receipts: YearRevenue;
  reserve: number;
  living: number;
  remaining: number;
}

export interface YearPlan {
  year: number;
  months: PlanMonth[];
  totals: PlanTotals;
  envelopes: Envelope[];
  goals: PlanGoal[];
  suggestion: ReserveSuggestion | null;
  ruleReservePercent: number | null;
  hasSplit: boolean;
  empty: boolean;
}

export interface YearPlanInput {
  year: number;
  forecast: Forecast;
  caisses: CaissesData;
  monthlyBudget: number;
  realLivingByMonth: Record<number, number>;
}

export interface PlanCase {
  id: FxCaseId;
  factor: number;
  totals: PlanTotals;
}
