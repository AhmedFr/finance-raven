import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { NOTIFICATIONS_API_PATHS, pushSubscriptionRequestSchema, subscriptionRemoveRequestSchema } from "../shared";
import { isForbiddenEndpointHost } from "./endpointGuard";
import { listSubscriptions, removeSubscriptionByEndpoint, upsertSubscription } from "./subscriptionsRepository";

function isAcceptedEndpoint(endpoint: string, testHooks: boolean): boolean {
  if (testHooks) return ["https:", "http:"].includes(new URL(endpoint).protocol);
  return !isForbiddenEndpointHost(endpoint);
}

export function createSubscriptionRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(NOTIFICATIONS_API_PATHS.subscriptions, async (c) => {
    const rows = await listSubscriptions(deps.db);
    return c.json({
      subscriptions: rows.map((row) => ({
        id: row.id,
        label: row.label,
        endpointHost: new URL(row.endpoint).host,
        createdAt: row.createdAt.toISOString(),
      })),
    });
  });

  routes.post(NOTIFICATIONS_API_PATHS.subscriptions, requireJson, async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = pushSubscriptionRequestSchema.safeParse(body);
    if (!parsed.success || !isAcceptedEndpoint(parsed.data.endpoint, deps.config.testHooks)) {
      return jsonError(c, 400, "invalid_request");
    }
    const { endpoint, keys, label } = parsed.data;
    const id = await upsertSubscription(deps.db, { endpoint, p256dh: keys.p256dh, auth: keys.auth, label }, randomUUID());
    return c.json({ id });
  });

  routes.post(NOTIFICATIONS_API_PATHS.subscriptionsRemove, requireJson, async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = subscriptionRemoveRequestSchema.safeParse(body);
    if (!parsed.success) return jsonError(c, 400, "invalid_request");
    await removeSubscriptionByEndpoint(deps.db, parsed.data.endpoint);
    return c.body(null, 204);
  });

  return routes;
}
