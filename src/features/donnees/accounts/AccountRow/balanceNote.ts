import { formatDay } from "../../../../domain/format/format";
import type { AccountBalanceView } from "./AccountRow.types";

export function balanceNote(balance: AccountBalanceView, lastStatement: string | null): string {
  const kind = balance.source === "releve" ? "Solde du relevé" : "Solde calculé";
  return balance.date === lastStatement ? kind : `${kind} au ${formatDay(balance.date)}`;
}
