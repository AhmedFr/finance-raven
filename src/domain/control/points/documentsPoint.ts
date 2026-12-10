import type { ControlInput, ControlPoint } from "../control.types";
import { LOCAL_DOCUMENTS_DETAIL } from "../control.constants";
import { documentsSummary } from "../documentsSummary";
import { makePoint, plural } from "./makePoint";

const TITLE = "Relevés conservés";

export function documentsPoint({ statements, mode }: ControlInput): ControlPoint {
  if (statements.length === 0) return makePoint("documents", "todo", TITLE, "Aucun relevé importé.");
  if (mode === "local") return makePoint("documents", "warn", TITLE, LOCAL_DOCUMENTS_DETAIL);
  const { missing, total } = documentsSummary(statements);
  if (missing.length === 0) return makePoint("documents", "ok", TITLE, `${plural(total, "relevé conservé", "relevés conservés")} avec son fichier.`);
  return makePoint("documents", "warn", TITLE, `${plural(missing.length, "relevé", "relevés")} sans fichier conservé sur ${total}.`);
}
