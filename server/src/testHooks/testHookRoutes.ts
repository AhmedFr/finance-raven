import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { requireUser } from "../auth";
import { runNotifications } from "../notifications";
import type { NotificationServices } from "../notifications";
import { TEST_HOOK_PATHS, testRunRequestSchema } from "../shared";
import { createPushSink } from "./pushSink";

export function createTestHookRoutes(deps: AppDeps, services: NotificationServices): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  const sink = createPushSink();

  routes.post(TEST_HOOK_PATHS.run, requireUser, requireJson, async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = testRunRequestSchema.safeParse(body);
    if (!parsed.success) return jsonError(c, 400, "invalid_request");
    return c.json(await runNotifications(deps, services, new Date(parsed.data.at)));
  });

  routes.post(`${TEST_HOOK_PATHS.pushSink}/:id`, async (c) => {
    const body = Buffer.from(await c.req.arrayBuffer());
    sink.add({
      id: c.req.param("id"),
      receivedAt: deps.now().toISOString(),
      headers: Object.fromEntries(c.req.raw.headers.entries()),
      bodyBase64: body.toString("base64"),
    });
    return c.body(null, 201);
  });

  routes.get(TEST_HOOK_PATHS.pushSink, (c) => c.json({ records: sink.list() }));

  routes.delete(TEST_HOOK_PATHS.pushSink, (c) => {
    sink.clear();
    return c.body(null, 204);
  });

  return routes;
}
