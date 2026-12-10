export function parseDecimal(text: string): number | null {
  const normalized = text.trim().replace(/\s/g, "").replace(",", ".");
  if (normalized === "") return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toInputText(value: number | null): string {
  return value === null ? "" : String(value);
}
