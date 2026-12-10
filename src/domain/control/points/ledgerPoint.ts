import type { ControlInput, ControlPoint } from "../control.types";
import { makePoint } from "./makePoint";

const TITLE = "Livre des recettes";

export function ledgerPoint({ ledger }: ControlInput): ControlPoint {
  const received = ledger.entries.filter((e) => e.status === "recu");
  if (received.length === 0) return makePoint("ledger", "na", TITLE, "Aucun encaissement reçu pour l'instant.");
  const missingEur = received.filter((e) => e.currency !== "EUR" && e.eurReceived === null).length;
  if (missingEur > 0) {
    const detail = `${missingEur} encaissement${missingEur > 1 ? "s" : ""} en devise sans montant en euros reçu : le livre utilise une estimation.`;
    return makePoint("ledger", "warn", TITLE, detail);
  }
  return makePoint("ledger", "ok", TITLE, `${received.length} encaissement${received.length > 1 ? "s" : ""} reçu${received.length > 1 ? "s" : ""}, prêt${received.length > 1 ? "s" : ""} à exporter.`);
}
