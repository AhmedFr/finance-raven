import type { PlanMonth, PlanTotals } from "./plan.types";

export function planTotals(months: PlanMonth[]): PlanTotals {
  const totals: PlanTotals = { receipts: { received: 0, planned: 0, projected: 0, total: 0 }, reserve: 0, living: 0, remaining: 0 };
  for (const month of months) {
    totals.receipts.received += month.receipts.received;
    totals.receipts.planned += month.receipts.planned;
    totals.receipts.projected += month.receipts.projected;
    totals.receipts.total += month.receipts.total;
    totals.reserve += month.reserve;
    totals.living += month.living.amount;
    totals.remaining += month.remaining;
  }
  return totals;
}
