import type { ExitCalendarInput, ExitYear, KeyDate } from "./exit.types";
import { yearOf } from "../dates/dates";
import { formatDay, formatEur } from "../format/format";
import { tvaThresholds } from "../thresholds/thresholds";
import { CFE_DUE_MONTH_DAY, VFL_OPTION_MONTH_DAY } from "./exit.constants";
import { tvaProgress } from "./tvaCrossing";

function tvaDates(input: ExitCalendarInput): KeyDate[] {
  const out: KeyDate[] = [];
  const current = yearOf(input.today);
  for (const year of [current, current + 1]) {
    const t = tvaThresholds(year, input.profile);
    const progress = tvaProgress(input, year);
    for (const [kind, label, limit] of [["tva_base", "base", t.base], ["tva_majore", "majoré", t.majore]] as const) {
      const crossing = progress.crossing(limit);
      const date = crossing && crossing >= input.today ? crossing : null;
      const crossed = crossing !== null;
      out.push({
        id: `${kind}-${year}`, kind, date,
        title: `Seuil ${label} de TVA ${year} : ${formatEur(limit)}`,
        detail: `CA clients France ${year} (réel, prévu et projeté) : ${formatEur(progress.caFR)}.${
          crossing ? ` Seuil franchi le ${formatDay(crossing)}.` : ""}`,
        tone: crossed ? (kind === "tva_majore" ? "crit" : "warn") : "neutral",
      });
    }
  }
  return out;
}

function yearlyDeadlines(input: ExitCalendarInput): KeyDate[] {
  const first = yearOf(input.profile.creationDate);
  const out: KeyDate[] = [];
  for (let year = first + 1; year <= first + 4; year += 1) {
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

export function buildKeyDates(input: ExitCalendarInput, years: ExitYear[]): KeyDate[] {
  const out = [...tvaDates(input), ...yearlyDeadlines(input)];
  const meeting = input.accountantMeetingDate;
  if (meeting && meeting >= input.today) {
    out.push({
      id: "accountant", kind: "accountant", date: meeting, tone: "neutral",
      title: "Rendez-vous comptable", detail: "Prépare le dossier comptable avant ce jour.",
    });
  }
  const exit = years.find((y) => y.exitDate);
  if (exit?.exitDate && exit.exitDate >= input.today) {
    out.push({
      id: "micro_exit", kind: "micro_exit", date: exit.exitDate, tone: "crit",
      title: "Sortie du régime micro",
      detail: `Plafond dépassé en ${exit.year - 1} et ${exit.year} : régime réel dès le ${formatDay(exit.exitDate)}.`,
    });
  }
  return out.sort((a, b) => (a.date === b.date ? 0 : a.date === null ? 1 : b.date === null ? -1 : a.date.localeCompare(b.date)));
}
