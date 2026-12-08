import type { Tone } from "../../../domain/model.types";
import type { ExitStatusKind } from "../../../domain/exit/exit.types";
import { parseIso } from "../../../domain/dates/dates";

const MONTHS_LONG = [
  "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

export function formatLongDate(iso: string): string {
  const { y, m, d } = parseIso(iso);
  return `${d === 1 ? "1er" : d} ${MONTHS_LONG[m - 1]} ${y}`;
}

export const STATUS_TONE: Record<ExitStatusKind, Tone> = {
  no_risk: "good",
  first_year_over: "warn",
  exit_required: "crit",
  out_of_micro: "neutral",
};

export interface BarShares {
  real: number;
  planned: number;
  projected: number;
  cap: number;
}

export function barShares(real: number, planned: number, projected: number, cap: number): BarShares {
  const scale = Math.max(real + planned + projected, cap, 1);
  const pct = (x: number) => (Math.max(x, 0) / scale) * 100;
  return { real: pct(real), planned: pct(planned), projected: pct(projected), cap: pct(cap) };
}
