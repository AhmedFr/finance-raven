import { emailMessage } from "../shared";
import type { AlertItem, ChannelResult } from "../shared";
import { NO_RECIPIENT_DETAIL } from "./notifications.constants";
import type { MailSender } from "./notifications.types";

export async function deliverMail(
  sender: MailSender,
  recipient: string | null,
  alerts: AlertItem[],
  publicUrl: string,
): Promise<ChannelResult> {
  if (recipient === null) return { channel: "email", ok: false, detail: NO_RECIPIENT_DETAIL };
  const outcome = await sender.send(recipient, emailMessage(alerts, publicUrl));
  return { channel: "email", ok: outcome.ok, detail: outcome.detail };
}
