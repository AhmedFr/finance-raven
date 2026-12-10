import type { ControlInput, ControlPoint } from "../control.types";
import { makePoint, plural } from "./makePoint";

export function journalPoint({ journal }: ControlInput): ControlPoint {
  const detail = `${plural(journal.events.length, "événement", "événements")} dans le journal, ${plural(journal.dropped, "ancien événement écarté", "anciens événements écartés")}.`;
  return makePoint("journal", "ok", "Journal des modifications", detail);
}
