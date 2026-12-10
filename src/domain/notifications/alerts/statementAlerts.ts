import type { MissingStatement } from "../../checks/missingStatements";
import type { AlertItem } from "../notifications.types";
import { MONTH_NAMES } from "../notifications.constants";

export function statementAlerts(missing: MissingStatement[]): AlertItem[] {
  return missing.map((s) => {
    const monthName = MONTH_NAMES[Number(s.month.slice(5, 7)) - 1];
    const label = `${monthName} ${s.month.slice(0, 4)}`;
    return {
      key: `statement_missing:${s.accountId}:${s.month}`,
      kind: "statement_missing",
      title: `Relevé de ${label} manquant : ${s.label}`,
      body: `Importe le relevé ${s.bank} de ${label} pour garder tes rapprochements à jour.`,
      url: "/donnees/import",
      date: `${s.month}-01`,
    };
  });
}
