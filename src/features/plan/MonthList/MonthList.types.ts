import type { Envelope } from "../../../domain/caisses/caisses.types";
import type { PlanMonth } from "../../../domain/plan/plan.types";

export interface MonthListProps {
  year: number;
  months: PlanMonth[];
  envelopes: Envelope[];
  hasSplit: boolean;
}
