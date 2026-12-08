import { bareme } from "../tax/tax";

export function marginalIncomeTax(taxable: number, otherIncome: number, parts: number): number {
  if (taxable <= 0) return 0;
  return bareme(taxable + otherIncome, parts) - bareme(otherIncome, parts);
}
