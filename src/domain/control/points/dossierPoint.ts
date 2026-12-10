import type { ControlPoint } from "../control.types";
import { makePoint } from "./makePoint";

export function dossierPoint(): ControlPoint {
  return makePoint("dossier", "ok", "Dossier de contrôle", "Le dossier zip se génère à la demande, depuis tes données.");
}
