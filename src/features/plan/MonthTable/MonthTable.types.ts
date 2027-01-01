import type { Envelope } from "../../../domain/caisses/caisses.types";
import type { PlanMonth, PlanTotals } from "../../../domain/plan/plan.types";

export interface MonthTableProps {
  year: number;
  months: PlanMonth[];
  totals: PlanTotals;
  envelopes: Envelope[];
  hasSplit: boolean;
}
