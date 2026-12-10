import type { StoreApi } from "zustand";
import type { Declaration } from "../domain/control/control.types";
import { newId } from "../lib/newId";
import type { AppActions, AppStore } from "./appStore.types";
import { withDeclarationRemoved, withDeclarationSaved, withEvents } from "./controlOps";
import { journalDeclarationDeleted, journalDeclarationSaved } from "./journalRecorders";

type Set = StoreApi<AppStore>["setState"];
type ControlKeys = "saveDeclaration" | "removeDeclaration" | "recordJournal";

export function createControlActions(set: Set): Pick<AppActions, ControlKeys> {
  return {
    saveDeclaration: (input, id) => {
      let saved = null as Declaration | null;
      set((s) => {
        const result = withDeclarationSaved(s.control, input, newId, id);
        saved = result.declaration;
        return { control: journalDeclarationSaved(s, result.data, result.before, result.declaration) };
      });
      return saved as Declaration;
    },
    removeDeclaration: (id) =>
      set((s) => {
        const result = withDeclarationRemoved(s.control, id);
        if (!result.removed) return s;
        return { control: journalDeclarationDeleted(s, result.data, result.removed) };
      }),
    recordJournal: (events) => set((s) => (events.length === 0 ? s : { control: withEvents(s.control, events) })),
  };
}
