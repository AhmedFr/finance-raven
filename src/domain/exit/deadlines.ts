import type { ExitCalendarInput, KeyDate } from "./exit.types";
import { yearOf } from "../dates/dates";
import { formatEur } from "../format/format";
import { CFE_DUE_MONTH_DAY, DEADLINE_LOOKAHEAD_YEARS, VFL_OPTION_MONTH_DAY } from "./exit.constants";

export function yearlyDeadlines(input: ExitCalendarInput): KeyDate[] {
  const current = yearOf(input.today);
  const firstYear = Math.max(yearOf(input.profile.creationDate) + 1, current);
  const out: KeyDate[] = [];
  for (let year = firstYear; year <= current + DEADLINE_LOOKAHEAD_YEARS; year += 1) {
    const vfl = `${year - 1}-${VFL_OPTION_MONTH_DAY}`;
    const cfe = `${year}-${CFE_DUE_MONTH_DAY}`;
    if (vfl >= input.today) {
      out.push({
        id: `vfl_option-${year}`, kind: "vfl_option", date: vfl, tone: "neutral",
        title: `Option versement libératoire pour ${year}`,
        detail: "À demander avant le 30 septembre de l'année précédente.",
      });
    }
    if (cfe >= input.today) {
      out.push({
        id: `cfe-${year}`, kind: "cfe", date: cfe, tone: "neutral",
        title: `CFE ${year}`,
        detail: `Paiement au plus tard le 15 décembre, environ ${formatEur(input.profile.cfePerYear)}.`,
      });
    }
  }
  return out;
}
