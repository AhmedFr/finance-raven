import type { ReserveSuggestion } from "../../../domain/forecast/forecast.types";
import type { PlanTotals } from "../../../domain/plan/plan.types";

export interface PlanSummaryProps {
  year: number;
  totals: PlanTotals;
  suggestion: ReserveSuggestion | null;
}
