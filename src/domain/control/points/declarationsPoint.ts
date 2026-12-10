import type { ControlInput, ControlPoint } from "../control.types";
import { declarationRows } from "../declarationRows";
import { makePoint, plural } from "./makePoint";

const TITLE = "Déclarations URSSAF";

export function declarationsPoint({ ledger, declarations, today }: ControlInput): ControlPoint {
  const closed = declarationRows(ledger, declarations, today).filter((r) => r.status !== "not_due");
  if (closed.length === 0) return makePoint("declarations", "na", TITLE, "Aucune période échue à déclarer.");
  const missing = closed.filter((r) => r.declaration === null).length;
  if (missing > 0) return makePoint("declarations", "todo", TITLE, `${plural(missing, "période échue", "périodes échues")} sans déclaration enregistrée.`);
  const noProof = declarations.filter((d) => d.proof === null).length;
  if (noProof > 0) return makePoint("declarations", "warn", TITLE, `${plural(noProof, "déclaration", "déclarations")} sans preuve.`);
  return makePoint("declarations", "ok", TITLE, "Toutes les périodes échues sont déclarées avec une preuve.");
}
