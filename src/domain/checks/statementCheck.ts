import type { Check, ChecksInput } from "./checks.types";
import type { MissingStatement } from "./missingStatements";

const MONTH_NAMES = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export function monthName(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function statementCheck({ missingStatements }: ChecksInput): Check | null {
  const list: MissingStatement[] = missingStatements ?? [];
  if (list.length === 0) return null;
  const name = monthName(list[0].month);
  const names = list.map((s) => `${s.bank} ${s.label}`).join(", ");
  return {
    id: "statement",
    tone: "warn",
    title: list.length === 1 ? `Relevé de ${name} manquant` : `${list.length} relevés de ${name} manquants`,
    body: `${names} : importe ${list.length === 1 ? "ce relevé" : "ces relevés"} depuis Données.`,
  };
}
