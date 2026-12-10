import { eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { passkeys } from "../db/schema";
import type { PasskeyList } from "./apiContract";
import { apiError } from "./apiError";
import { listPasskeyRows } from "./passkeyQueries";
import { requireUser } from "./requireUser";

export function passkeyListRoutes(deps: AppDeps): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  app.use("/auth/passkeys", requireUser);
  app.use("/auth/passkeys/*", requireUser);

  app.get("/auth/passkeys", async (c) => {
    const rows = await listPasskeyRows(deps.db);
    const body: PasskeyList = {
      passkeys: rows.map((row) => ({
        id: row.id,
        label: row.label,
        createdAt: row.createdAt.toISOString(),
        lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
      })),
    };
    return c.json(body);
  });

  app.delete("/auth/passkeys/:id", async (c) => {
    const removed = await deps.db.delete(passkeys).where(eq(passkeys.id, c.req.param("id"))).returning({ id: passkeys.id });
    if (removed.length === 0) return apiError(c, 404, "not_found");
    return c.body(null, 204);
  });

  return app;
}
