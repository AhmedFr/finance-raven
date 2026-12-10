import type { AlertItem, OverdueEntry } from "../notifications.types";
import { formatDay, formatEur } from "../../format/format";

export function paymentAlerts(entries: OverdueEntry[]): AlertItem[] {
  return entries.map((e) => ({
    key: `payment_overdue:${e.entryId}:${e.date}`,
    kind: "payment_overdue",
    title: `Paiement attendu non reçu : ${e.client}`,
    body: `${e.label} (${formatEur(e.amountEur)}) était prévu le ${formatDay(e.date)}.`,
    url: "/encaissements",
    date: e.date,
  }));
}
