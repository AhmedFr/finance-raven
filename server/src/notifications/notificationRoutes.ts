import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { NOTIFICATIONS_API_PATHS } from "../shared";
import type { NotificationServices } from "./notifications.types";
import { sendTestNotification } from "./sendTest";
import { listHistory } from "./sentRepository";
import { createSettingsRoutes } from "./settingsRoutes";
import { createSubscriptionRoutes } from "./subscriptionRoutes";

export const NOTIFICATIONS_GUARDED_PREFIX = "/api/notifications";

export function createNotificationRoutes(deps: AppDeps, services: NotificationServices): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  routes.route("/", createSettingsRoutes(deps));
  routes.route("/", createSubscriptionRoutes(deps));

  routes.post(NOTIFICATIONS_API_PATHS.test, async (c) => c.json(await sendTestNotification(deps, services)));
  routes.get(NOTIFICATIONS_API_PATHS.history, async (c) => c.json({ items: await listHistory(deps.db) }));

  return routes;
}
