import type { Deadline } from "../../dashboard/dashboard.types";
import type { AlertItem } from "../notifications.types";
import { formatEur } from "../../format/format";
import { dayMonth } from "./dayMonth";

function titleOf(d: Deadline): string {
  const when = dayMonth(d.date);
  if (d.kind === "urssaf") return d.overdue ? `URSSAF : échéance dépassée depuis le ${when}` : `URSSAF : déclaration et paiement avant le ${when}`;
  if (d.kind === "ir") return d.overdue ? `Impôt sur le revenu : échéance dépassée depuis le ${when}` : `Impôt sur le revenu : paiement prévu le ${when}`;
  return `${d.title} : le ${when}`;
}

function bodyOf(d: Deadline): string {
  const head = d.kind === "urssaf" || d.kind === "ir" ? `${d.title}. ` : "";
  const amount = d.amount !== null ? ` Montant estimé : ${formatEur(d.amount)}.` : "";
  return `${head}${d.detail}${amount}`;
}

export function deadlineAlerts(deadlines: Deadline[]): AlertItem[] {
  return deadlines.map((d) => ({
    key: d.overdue ? `deadline:${d.id}:overdue` : `deadline:${d.id}`,
    kind: "deadline",
    title: titleOf(d),
    body: bodyOf(d),
    url: d.kind === "bascule" ? "/bascule/calendrier" : "/impots",
    date: d.date,
  }));
}
