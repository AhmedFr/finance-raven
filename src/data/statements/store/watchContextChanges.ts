import { instanceStatusStore } from "../../../instance/status/instanceStatus.store";
import { readContext } from "./statementsContext";
import type { StatementsStore } from "../statementsStore.types";

interface Resettable {
  getState(): Pick<StatementsStore, "loadedFor" | "reset">;
}

export function watchContextChanges(store: Resettable): () => void {
  return instanceStatusStore.subscribe(() => {
    const { loadedFor, reset } = store.getState();
    if (loadedFor !== null && loadedFor !== readContext().key) reset();
  });
}
