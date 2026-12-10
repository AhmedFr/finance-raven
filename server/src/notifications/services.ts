import type { AppConfig } from "../app.types";
import { systemHostResolver } from "./hostResolver";
import { createMailSender } from "./mailSender";
import type { NotificationServices } from "./notifications.types";
import { createPushSender } from "./pushSender";

export function createNotificationServices(config: AppConfig): NotificationServices {
  return { push: createPushSender(config.vapid, fetch, config.testHooks ? {} : { resolveHost: systemHostResolver }), mail: createMailSender(config.smtp) };
}
