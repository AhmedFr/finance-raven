import type { DecimalSeparator } from "../statements.types";

const MINUS_SIGNS = /[−–‒‐]/g;
const SPACES = /[\s   ']/g;
const NOISE = /[^\d.,\-+()]/g;
const NUMBER = /^(\d+(\.\d*)?|\.\d+)$/;

export function parseAmount(text: string, decimal: DecimalSeparator): number | null {
  let value = text.replace(MINUS_SIGNS, "-").replace(SPACES, "");
  let negative = false;
  if (/^\(.*\)$/.test(value)) {
    negative = true;
    value = value.slice(1, -1);
  }
  value = value.replace(NOISE, "");
  if (value.startsWith("-")) {
    negative = !negative;
    value = value.slice(1);
  } else if (value.startsWith("+")) {
    value = value.slice(1);
  }
  if (value.endsWith("-")) {
    negative = !negative;
    value = value.slice(0, -1);
  }
  const normalized =
    decimal === "," ? value.replace(/\./g, "").replace(",", ".") : value.replace(/,/g, "");
  if (!NUMBER.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return null;
  return negative ? -parsed : parsed;
}
