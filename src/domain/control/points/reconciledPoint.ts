import type { ControlInput, ControlPoint } from "../control.types";
import { reconciliationSummary } from "../reconciliationSummary";
import { makePoint, plural } from "./makePoint";

const TITLE = "Encaissements rapprochés";

export function reconciledPoint({ entries, transactions, accounts, statementsReady }: ControlInput): ControlPoint {
  if (!statementsReady) return makePoint("reconciled", "na", TITLE, "Les relevés se chargent.");
  if (accounts.length === 0) return makePoint("reconciled", "todo", TITLE, "Ajoute un compte et importe un relevé pour rapprocher tes encaissements.");
  const summary = reconciliationSummary(entries, transactions);
  if (summary.share === 1) {
    const detail = summary.received === 0 ? "Aucun encaissement à rapprocher." : "Tous les encaissements reçus sont rapprochés d'une ligne bancaire.";
    return makePoint("reconciled", "ok", TITLE, detail);
  }
  const missing = summary.unreconciled.length;
  const detail = `${plural(missing, "encaissement reçu n'est", "encaissements reçus ne sont")} pas rapproché${missing > 1 ? "s" : ""} sur ${summary.received}.`;
  return makePoint("reconciled", "warn", TITLE, detail);
}
