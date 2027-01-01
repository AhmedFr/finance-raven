import type { Envelope } from "../../../domain/caisses/caisses.types";
import type { PlanMonth } from "../../../domain/plan/plan.types";

export interface MonthRowProps {
  month: PlanMonth;
  envelopes: Envelope[];
  showUnallocated: boolean;
}
