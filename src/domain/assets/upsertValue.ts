import type { AssetValue, AssetValueInput } from "./assets.types";
import { sortHistory } from "./history";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isCalendarDate(date: string): boolean {
  if (!ISO_DATE.test(date)) return false;
  const [y, m, d] = date.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === m - 1 && probe.getUTCDate() === d;
}

export function isValidAssetValue(input: AssetValueInput): boolean {
  if (!isCalendarDate(input.date)) return false;
  return Number.isFinite(input.amount) && input.amount >= 0;
}

export function upsertValue(history: AssetValue[], input: AssetValueInput, newId: () => string): AssetValue[] {
  const exists = history.some((v) => v.date === input.date);
  const next = exists
    ? history.map((v) => (v.date === input.date ? { ...v, amount: input.amount } : v))
    : [...history, { id: newId(), date: input.date, amount: input.amount }];
  return sortHistory(next);
}
