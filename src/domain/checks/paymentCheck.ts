import type { Check, ChecksInput } from "./checks.types";
import { formatDay, formatEur } from "../format/format";
import { PAYMENT_CHECK_MAX_LISTED } from "./checks.constants";

export function paymentCheck({ overdueEntries }: ChecksInput): Check | null {
  const list = overdueEntries ?? [];
  if (list.length === 0) return null;
  const listed = list
    .slice(0, PAYMENT_CHECK_MAX_LISTED)
    .map((e) => `${e.label} (${formatEur(e.amountEur)}) prévu le ${formatDay(e.date)}`)
    .join(", ");
  const rest = list.length - PAYMENT_CHECK_MAX_LISTED;
  return {
    id: "payment",
    tone: "warn",
    title: list.length === 1 ? `Paiement attendu non reçu : ${list[0].client}` : `${list.length} paiements attendus non reçus`,
    body: rest > 0 ? `${listed} et ${rest} autres.` : `${listed}.`,
  };
}
