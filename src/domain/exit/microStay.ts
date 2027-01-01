import { yearOf } from "../dates/dates";
import type { ExitStatusKind } from "./exit.types";

const NOTES: Record<ExitStatusKind, string | null> = {
  no_risk: null,
  first_year_over: "Tu peux rester en micro toute cette année et la suivante.",
  exit_required: "Dernière année en micro : tu peux y rester toute l'année, jusqu'au 31 décembre.",
  out_of_micro: "La micro n'est plus possible.",
};

export const microNoteOf = (status: ExitStatusKind): string | null => NOTES[status];

export function microUntilSentence(exitDate: string, today: string): string {
  const verb = today < exitDate ? "Tu peux rester" : "Tu pouvais rester";
  return `${verb} en micro jusqu'au 31 décembre ${yearOf(exitDate) - 1}.`;
}
