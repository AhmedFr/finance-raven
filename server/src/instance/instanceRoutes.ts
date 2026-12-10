import { sql } from "drizzle-orm";
import { Hono } from "hono";
import { getOwner, hasPasskey } from "../auth";
import type { AppDeps, AppEnv } from "../app.types";
import { API_PATHS } from "../shared";
import type { InstanceInfo } from "../shared";

export function createInstanceRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(API_PATHS.instance, async (c) => {
    const owner = await getOwner(deps.db);
    const user = c.var.user;
    const setupRequired = owner === null;
    const info: InstanceInfo = {
      app: "finance-raven",
      mode: "instance",
      version: deps.config.version,
      setupRequired,
      setupTokenRequired: setupRequired && deps.config.setupToken !== null,
      passkeyAvailable: owner !== null && (await hasPasskey(deps.db)),
      user: user ? { email: user.email } : null,
    };
    return c.json(info);
  });

  routes.get(API_PATHS.health, async (c) => {
    try {
      await deps.db.execute(sql`SELECT 1`);
      return c.json({ ok: true, db: "up" });
    } catch {
      return c.json({ ok: false, db: "down" }, 503);
    }
  });

  return routes;
}
