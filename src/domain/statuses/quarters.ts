import { ruleValue } from "./statuses.constants";

export function retirementQuarters(annualBase: number): number {
  const threshold = ruleValue("quarter_threshold_2026");
  return Math.max(0, Math.min(4, Math.floor(annualBase / threshold)));
}
