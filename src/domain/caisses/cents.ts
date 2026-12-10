export const CENT_TOLERANCE = 1;

export function toCents(x: number): number {
  return Number.isFinite(x) ? Math.round(x * 100) : 0;
}

export function fromCents(c: number): number {
  return c / 100;
}
