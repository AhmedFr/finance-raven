import type { AppDeps } from "../app.types";
import { localClock, testAlert } from "../shared";
import type { SendResult } from "../shared";
import { deliver } from "./deliver";
import type { NotificationServices } from "./notifications.types";
import { readPrefs } from "./settingsRepository";

export async function sendTestNotification(deps: AppDeps, services: NotificationServices): Promise<SendResult> {
  const at = deps.now();
  const prefs = await readPrefs(deps.db);
  const alert = testAlert(localClock(at, prefs.timeZone));
  const [results] = await deliver(deps, services, prefs, [alert], at);
  return { results: results ?? [] };
}
