import { isApiError } from "../../instance/api/apiError";
import { notice } from "../../instance/status/notices.constants";
import type { InstanceAdapterDeps } from "./instanceAdapter.types";
import type { SyncState } from "./syncState";

export interface ErrorHandlerOptions {
  deps: InstanceAdapterDeps;
  state: SyncState;
  goOffline: () => void;
  unauthorized: () => void;
}

export function createErrorHandler({ deps, state, goOffline, unauthorized }: ErrorHandlerOptions) {
  return (error: unknown): void => {
    if (!isApiError(error)) return deps.onStatus({ sync: "error", notice: notice("save_failed") });
    if (error.code === "network") return goOffline();
    if (error.status === 401) return unauthorized();
    if (error.code === "schema_mismatch") {
      state.blocked = true;
      return deps.onStatus({ sync: "error", notice: notice("schema_mismatch") });
    }
    deps.onStatus({ sync: "error", notice: notice("save_failed") });
  };
}
