import { instanceStatusStore } from "../../../instance/status/instanceStatus.store";
import type { AppMode } from "../../../instance/status/instanceStatus.types";

export interface StatementsContext {
  mode: AppMode;
  key: string;
  ready: boolean;
}

export function readContext(): StatementsContext {
  const { mode, user } = instanceStatusStore.getState();
  return { mode, key: `${mode}:${user?.email ?? ""}`, ready: mode === "local" || user !== null };
}
