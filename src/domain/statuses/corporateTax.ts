import { ruleValue } from "./statuses.constants";

export function corporateTax(profit: number): number {
  if (profit <= 0) return 0;
  const ceiling = ruleValue("is_reduced_ceiling");
  const reduced = Math.min(profit, ceiling) * ruleValue("is_reduced_rate");
  return reduced + Math.max(0, profit - ceiling) * ruleValue("is_normal_rate");
}
