import type { AppDeps } from "../app.types";
import { FIRST_RUN_DELAY_MS } from "./notifications.constants";
import type { NotificationServices } from "./notifications.types";
import { runNotifications } from "./runNotifications";

export interface SchedulerOptions {
  firstRunDelayMs?: number;
  log?: (line: string) => void;
}

export function startNotificationScheduler(
  deps: AppDeps,
  services: NotificationServices,
  options: SchedulerOptions = {},
): () => void {
  if (!deps.config.notifications.enabled) return () => {};
  const log = options.log ?? ((line: string) => console.log(line));
  let running = false;
  const tick = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      const result = await runNotifications(deps, services, deps.now());
      log(JSON.stringify({ level: "info", message: "notifications run", skipped: result.skipped, sent: result.sent.length }));
    } catch (error) {
      log(JSON.stringify({ level: "error", message: "notifications run failed", error: error instanceof Error ? error.message : "unknown" }));
    } finally {
      running = false;
    }
  };
  const first = setTimeout(() => void tick(), options.firstRunDelayMs ?? FIRST_RUN_DELAY_MS);
  const timer = setInterval(() => void tick(), deps.config.notifications.intervalMinutes * 60_000);
  first.unref();
  timer.unref();
  return () => {
    clearTimeout(first);
    clearInterval(timer);
  };
}
