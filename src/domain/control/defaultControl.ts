import { emptyJournal } from "../journal/emptyJournal";
import type { ControlData } from "./control.types";

export function defaultControl(): ControlData {
  return { declarations: [], journal: emptyJournal() };
}
