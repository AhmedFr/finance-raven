import type { ControlInput, ControlPoint, ControlPointId } from "./control.types";
import { CONTROL_POINT_ORDER } from "./control.constants";
import { ledgerPoint } from "./points/ledgerPoint";
import { reconciledPoint } from "./points/reconciledPoint";
import { proAccountPoint } from "./points/proAccountPoint";
import { declarationsPoint } from "./points/declarationsPoint";
import { declaredVsCalculatedPoint } from "./points/declaredVsCalculatedPoint";
import { documentsPoint } from "./points/documentsPoint";
import { journalPoint } from "./points/journalPoint";
import { dossierPoint } from "./points/dossierPoint";

const RULES: Record<ControlPointId, (input: ControlInput) => ControlPoint> = {
  ledger: ledgerPoint,
  reconciled: reconciledPoint,
  pro_account: proAccountPoint,
  declarations: declarationsPoint,
  declared_vs_calculated: declaredVsCalculatedPoint,
  documents: documentsPoint,
  journal: journalPoint,
  dossier: dossierPoint,
};

export function buildControlPoints(input: ControlInput): ControlPoint[] {
  return CONTROL_POINT_ORDER.map((id) => RULES[id](input));
}
