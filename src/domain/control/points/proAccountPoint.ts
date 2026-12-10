import type { ControlInput, ControlPoint } from "../control.types";
import { makePoint } from "./makePoint";

const TITLE = "Compte bancaire pro";

export function proAccountPoint({ accounts }: ControlInput): ControlPoint {
  const pro = accounts.filter((a) => a.scope === "pro").length;
  if (pro > 0) return makePoint("pro_account", "ok", TITLE, `${pro} compte${pro > 1 ? "s" : ""} pro déclaré${pro > 1 ? "s" : ""}.`);
  return makePoint("pro_account", "todo", TITLE, "Aucun compte marqué pro : sépare ton activité de ton compte perso.");
}
