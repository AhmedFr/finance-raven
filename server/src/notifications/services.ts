import type { AppConfig } from "../app.types";
import { createMailSender } from "./mailSender";
import type { NotificationServices } from "./notifications.types";
import { createPushSender } from "./pushSender";

export function createNotificationServices(config: AppConfig): NotificationServices {
  return { push: createPushSender(config.vapid), mail: createMailSender(config.smtp) };
}
