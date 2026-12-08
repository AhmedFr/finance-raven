import { toNullableNumber } from "../../../../lib/numbers";

export const CHARGE_YEAR_MIN = 2000;
export const CHARGE_YEAR_MAX = 2100;

export function parseChargeYear(raw: string): number | null {
  const t = raw.trim();
  if (!/^\d{4}$/.test(t)) return null;
  const year = Number(t);
  return year >= CHARGE_YEAR_MIN && year <= CHARGE_YEAR_MAX ? year : null;
}

export function parseChargeAmount(raw: string): number | null {
  const n = toNullableNumber(raw);
  return n !== null && n >= 0 ? n : null;
}
