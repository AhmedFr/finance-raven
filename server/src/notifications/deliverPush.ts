import type { Executor } from "../statements/executor.types";
import { pushPayload } from "../shared";
import type { AlertItem, ChannelResult } from "../shared";
import { NO_DEVICE_DETAIL } from "./notifications.constants";
import type { PushSender } from "./notifications.types";
import {
  listSubscriptions,
  markSubscriptionFailure,
  markSubscriptionSuccess,
  removeSubscriptionById,
} from "./subscriptionsRepository";
import type { SubscriptionRow } from "./subscriptionsRepository";

async function sendToDevice(db: Executor, sender: PushSender, row: SubscriptionRow, alert: AlertItem, at: Date): Promise<boolean> {
  const outcome = await sender.send({ endpoint: row.endpoint, p256dh: row.p256dh, auth: row.auth }, pushPayload(alert));
  if (outcome.ok) await markSubscriptionSuccess(db, row.id, at);
  else if (outcome.gone) await removeSubscriptionById(db, row.id);
  else await markSubscriptionFailure(db, row.id);
  return outcome.ok;
}

export async function deliverPush(db: Executor, sender: PushSender, alerts: AlertItem[], at: Date): Promise<ChannelResult[]> {
  const devices = await listSubscriptions(db);
  const results: ChannelResult[] = [];
  for (const alert of alerts) {
    if (devices.length === 0) {
      results.push({ channel: "push", ok: false, detail: NO_DEVICE_DETAIL });
      continue;
    }
    const settled = await Promise.allSettled(devices.map((device) => sendToDevice(db, sender, device, alert, at)));
    const delivered = settled.filter((entry) => entry.status === "fulfilled" && entry.value).length;
    results.push({ channel: "push", ok: delivered > 0, detail: `${delivered}/${devices.length}` });
  }
  return results;
}
