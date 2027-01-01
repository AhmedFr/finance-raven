import type { VflConditions as Conditions } from "../../../../domain/statuses/vflConditions";

export interface VflConditionsProps {
  conditions: Conditions;
  year: number;
  parts: number;
  active: boolean;
}
