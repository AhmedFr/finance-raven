import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError } from "../http";
import { API_PATHS, STORE_VERSION, putStateRequestSchema } from "../shared";
import { createImportHandler } from "./importHandler";
import { readState, writeState } from "./stateRepository";

const MAX_BODY_BYTES = 10 * 1024 * 1024;

export function createStateRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  const limit = bodyLimit({
    maxSize: MAX_BODY_BYTES,
    onError: (c) => jsonError(c, 413, "payload_too_large"),
  });

  routes.get(API_PATHS.state, async (c) => c.json(await readState(deps.db)));

  routes.put(API_PATHS.state, limit, async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    if (typeof body !== "object" || body === null) return jsonError(c, 400, "invalid_request");
    const sent = (body as { schemaVersion?: unknown }).schemaVersion;
    if (typeof sent === "number" && sent !== STORE_VERSION) return jsonError(c, 400, "schema_mismatch");
    const parsed = putStateRequestSchema.safeParse(body);
    if (!parsed.success) return jsonError(c, 400, "invalid_request");
    const result = await writeState(deps.db, parsed.data.baseRevision, parsed.data.data, deps.now());
    if (!result.ok) return c.json({ error: "conflict", current: result.current }, 409);
    const { revision, updatedAt } = result.document;
    return c.json({ revision, updatedAt: updatedAt ?? deps.now().toISOString() });
  });

  routes.post(API_PATHS.stateImport, limit, createImportHandler(deps));

  return routes;
}
