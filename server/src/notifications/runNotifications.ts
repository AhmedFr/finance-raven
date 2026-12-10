import type { AppDeps } from "../app.types";
import { evaluateAlerts, isQuietTime, localClock, selectUnsent } from "../shared";
import type { TestRunResponse } from "../shared";
import { deliver } from "./deliver";
import { loadSources } from "./loadSources";
import type { NotificationServices } from "./notifications.types";
import { ownerEmail } from "./ownerRepository";
import { claimAlert, releaseClaim, sentKeys, storeChannelResults } from "./sentRepository";
import { readPrefs } from "./settingsRepository";

const NOTHING: TestRunResponse = { skipped: "none", sent: [] };

export async function runNotifications(deps: AppDeps, services: NotificationServices, at: Date): Promise<TestRunResponse> {
  const prefs = await readPrefs(deps.db);
  if (!prefs.channels.push && !prefs.channels.email) return { skipped: "disabled", sent: [] };
  const clock = localClock(at, prefs.timeZone);
  if (isQuietTime(prefs.quietHours, clock.time)) return { skipped: "quiet_hours", sent: [] };
  if ((await ownerEmail(deps.db)) === null) return NOTHING;
  const sources = await loadSources(deps.db, clock.date, prefs);
  if (sources === null) return NOTHING;

  const candidates = evaluateAlerts({ clock, prefs, sources });
  const known = await sentKeys(deps.db, candidates.map((alert) => alert.key), at);
  const claimed = [];
  for (const alert of selectUnsent(candidates, known)) {
    if (await claimAlert(deps.db, alert, at)) claimed.push(alert);
  }
  const results = await deliver(deps, services, prefs, claimed, at);
  const sent: TestRunResponse["sent"] = [];
  for (const [index, alert] of claimed.entries()) {
    const channels = results[index] ?? [];
    if (channels.some((channel) => channel.ok)) await storeChannelResults(deps.db, alert.key, channels);
    else await releaseClaim(deps.db, alert.key);
    sent.push({ key: alert.key, kind: alert.kind, title: alert.title, channels });
  }
  return { skipped: "none", sent };
}
