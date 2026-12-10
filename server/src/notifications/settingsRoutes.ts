import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { NOTIFICATIONS_API_PATHS, notificationPrefsSchema } from "../shared";
import type { NotificationSettingsResponse } from "../shared";
import { ownerEmail } from "./ownerRepository";
import { readPrefs, writePrefs } from "./settingsRepository";

async function settingsResponse(deps: AppDeps): Promise<NotificationSettingsResponse> {
  const { vapid, smtp } = deps.config;
  return {
    prefs: await readPrefs(deps.db),
    server: {
      pushAvailable: vapid !== null,
      vapidPublicKey: vapid?.publicKey ?? null,
      emailAvailable: smtp !== null,
      ownerEmail: (await ownerEmail(deps.db)) ?? "",
    },
  };
}

export function createSettingsRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(NOTIFICATIONS_API_PATHS.settings, async (c) => c.json(await settingsResponse(deps)));

  routes.put(NOTIFICATIONS_API_PATHS.settings, requireJson, async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = notificationPrefsSchema.safeParse(body);
    if (!parsed.success) return jsonError(c, 400, "invalid_request");
    await writePrefs(deps.db, parsed.data, deps.now());
    return c.json(await settingsResponse(deps));
  });

  return routes;
}
