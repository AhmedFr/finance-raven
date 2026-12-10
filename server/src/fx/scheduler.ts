import type { AppDeps } from "../app.types";
import { ECB_SYNC_INTERVAL_MS } from "./fx.constants";
import { syncEcbRates } from "./syncEcb";
import type { SyncOptions } from "./syncEcb";

export function startEcbScheduler(deps: AppDeps, options: SyncOptions = {}): () => void {
  if (!deps.config.ecbSync) return () => {};
  void syncEcbRates(deps, options);
  const timer = setInterval(() => void syncEcbRates(deps, options), ECB_SYNC_INTERVAL_MS);
  timer.unref();
  return () => clearInterval(timer);
}
