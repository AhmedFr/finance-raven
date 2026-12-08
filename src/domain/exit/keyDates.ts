import type { ExitCalendarInput, ExitYear, KeyDate } from "./exit.types";
import { formatDay } from "../format/format";
import { yearlyDeadlines } from "./deadlines";
import { tvaDates } from "./tvaDates";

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
