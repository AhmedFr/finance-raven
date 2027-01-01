import type { Envelope } from "../../../domain/caisses/caisses.types";
import type { PlanMonth } from "../../../domain/plan/plan.types";

export interface MonthBlockProps {
  month: PlanMonth;
  envelopes: Envelope[];
  showUnallocated: boolean;
}
