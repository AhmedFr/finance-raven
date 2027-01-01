import type { Envelope } from "../../../domain/caisses/caisses.types";
import type { ReserveSuggestion } from "../../../domain/forecast/forecast.types";
import type { PlanGoal, PlanMonth, PlanTotals } from "../../../domain/plan/plan.types";
import { monthIndex } from "../../../domain/dates/dates";

export const envelopes: Envelope[] = [
  { id: "r", label: "Réserve fiscale", goal: null, targetDate: null, accountId: null, priority: 0, kind: "reserve_fiscale" },
  { id: "p", label: "Précaution", goal: 6000, targetDate: null, accountId: null, priority: 1, kind: "epargne" },
];

export const planMonth = (month: number, over: Partial<PlanMonth> = {}): PlanMonth => ({
  monthIndex: monthIndex(2027, month),
  state: "future",
  receipts: { received: 0, planned: 3000, projected: 0, total: 3000 },
  reserve: 900,
  living: { amount: 1500, basis: "budget" },
  remaining: 600,
  caisses: { r: { added: 900, balance: 1800 }, p: { added: 400, balance: 700 } },
  unallocated: 0,
  ...over,
});

export const realMonth = planMonth(1, {
  state: "past",
  receipts: { received: 3200, planned: 0, projected: 0, total: 3200 },
  living: { amount: 1320, basis: "real" },
  remaining: 980,
});

export const totals: PlanTotals = {
  receipts: { received: 3200, planned: 3000, projected: 1000, total: 7200 },
  reserve: 2100,
  living: 2820,
  remaining: 2280,
};

export const suggestion: ReserveSuggestion = {
  year: 2027,
  revenue: totals.receipts,
  social: 1800,
  cfp: 20,
  incomeTax: 280,
  versementLiberatoire: false,
  total: 2100,
  exactPercent: 34.2,
  percent: 35,
};

export const goal = (over: Partial<PlanGoal> = {}): PlanGoal => ({
  envelopeId: "p", label: "Précaution", goal: 6000, reachedMonthIndex: null, alreadyReached: false, ...over,
});
