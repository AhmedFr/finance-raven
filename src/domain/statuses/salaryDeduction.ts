import { ruleValue } from "./statuses.constants";

export function taxableSalary(netSalary: number): number {
  if (netSalary <= 0) return 0;
  const raw = netSalary * ruleValue("salary_deduction");
  const deduction = Math.min(netSalary, Math.min(ruleValue("salary_deduction_max"), Math.max(ruleValue("salary_deduction_min"), raw)));
  return netSalary - deduction;
}
