import { bareme } from "../tax/tax";

export function vflIncomeTax(revenue: number, vflRate: number, taxable: number, otherIncome: number, parts: number): number {
  const flat = (revenue * vflRate) / 100;
  if (otherIncome <= 0) return flat;
  const withMicro = (bareme(taxable + otherIncome, parts) * otherIncome) / (taxable + otherIncome);
  return flat + Math.max(0, withMicro - bareme(otherIncome, parts));
}
