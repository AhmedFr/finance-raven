import type { DebtSummary } from "../../../../domain/debts/debts.types";
import { formatMonthLabel } from "../debtFormat";

export function projectionText(summary: DebtSummary): string {
  if (summary.settled) return "Remboursée";
  if (summary.projectedEnd == null) return "Rythme inconnu";
  return `Fin prévue : ${formatMonthLabel(summary.projectedEnd)}`;
}
