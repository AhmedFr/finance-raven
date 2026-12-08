import type { ExitCalendarInput, KeyDate } from "./exit.types";
import { yearOf } from "../dates/dates";
import { formatDay, formatEur } from "../format/format";
import { tvaLimits } from "./tvaLimits";
import { tvaProgress } from "./tvaCrossing";

function earliest(a: string | null, b: string | null): string | null {
  if (a === null) return b;
  if (b === null) return a;
  return a < b ? a : b;
}

function yearTvaDates(input: ExitCalendarInput, year: number): { dates: KeyDate[]; anyCrossing: boolean } {
  const limits = tvaLimits(input, year);
  const progress = tvaProgress(input, year);
  const dates: KeyDate[] = [];
  let anyCrossing = false;
  for (const kind of ["tva_base", "tva_majore"] as const) {
    const key = kind === "tva_base" ? "base" : "majore";
    const limit = limits.total[key];
    const crossing = earliest(
      progress.crossing(limit),
      limits.services ? progress.servicesCrossing(limits.services[key]) : null,
    );
    if (crossing) anyCrossing = true;
    const servicesPart = limits.services
      ? ` Part prestations de services : ${formatEur(progress.caServicesFR)} (seuil ${formatEur(limits.services[key])}).`
      : "";
    dates.push({
      id: `${kind}-${year}`, kind, date: crossing && crossing >= input.today ? crossing : null,
      title: `Seuil ${key === "base" ? "base" : "majoré"} de TVA ${year} : ${formatEur(limit)}`,
      detail: `CA clients France ${year} (réel, prévu et projeté) : ${formatEur(progress.caFR)}.${servicesPart}${
        crossing ? ` Seuil franchi le ${formatDay(crossing)}.` : ""}`,
      tone: crossing ? (kind === "tva_majore" ? "crit" : "warn") : "neutral",
    });
  }
  return { dates, anyCrossing };
}

export function tvaDates(input: ExitCalendarInput): KeyDate[] {
  const current = yearOf(input.today);
  const now = yearTvaDates(input, current);
  const next = yearTvaDates(input, current + 1);
  return next.anyCrossing ? [...now.dates, ...next.dates] : now.dates;
}
