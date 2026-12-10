import type { ControlInput, ControlPoint } from "../control.types";
import { declarationRows } from "../declarationRows";
import { makePoint, plural } from "./makePoint";

const TITLE = "CA déclaré et CA calculé";

export function declaredVsCalculatedPoint({ ledger, declarations, today }: ControlInput): ControlPoint {
  if (declarations.length === 0) return makePoint("declared_vs_calculated", "na", TITLE, "Aucune déclaration à comparer.");
  const gaps = declarationRows(ledger, declarations, today).filter((r) => r.status === "difference").length;
  if (gaps > 0) return makePoint("declared_vs_calculated", "warn", TITLE, `${plural(gaps, "période", "périodes")} avec un écart entre le CA déclaré et le CA calculé.`);
  return makePoint("declared_vs_calculated", "ok", TITLE, "Le CA déclaré correspond au CA calculé.");
}
