import type { AppDeps } from "../app.types";
import type { AlertItem, ChannelResult, NotificationPrefs } from "../shared";
import { deliverMail } from "./deliverMail";
import { deliverPush } from "./deliverPush";
import type { NotificationServices } from "./notifications.types";
import { ownerEmail } from "./ownerRepository";

export async function deliver(
  deps: AppDeps,
  services: NotificationServices,
  prefs: NotificationPrefs,
  alerts: AlertItem[],
  at: Date,
): Promise<ChannelResult[][]> {
  const perAlert: ChannelResult[][] = alerts.map(() => []);
  if (alerts.length === 0) return perAlert;
  if (prefs.channels.push) {
    const pushResults = await deliverPush(deps.db, services.push, alerts, at);
    pushResults.forEach((result, index) => perAlert[index]?.push(result));
  }
  if (prefs.channels.email) {
    const recipient = prefs.email ?? (await ownerEmail(deps.db));
    const result = await deliverMail(services.mail, recipient, alerts, deps.config.origin);
    perAlert.forEach((list) => list.push(result));
  }
  return perAlert;
}
