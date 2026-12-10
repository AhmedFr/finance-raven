import { Hono } from "hono";
import { columnMappingSchema } from "../../../src/domain/statements/statements.schema";
import { STATEMENTS_API_PATHS } from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { listMappings, saveMapping } from "./mappingsRepository";
import { parseBody } from "./parseBody";

export function createMappingRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(STATEMENTS_API_PATHS.mappings, async (c) => c.json({ mappings: await listMappings(deps.db) }));

  routes.put("/api/mappings/:id", requireJson, async (c) => {
    const mapping = await parseBody(c, columnMappingSchema);
    if (!mapping || mapping.id !== c.req.param("id")) return jsonError(c, 400, "invalid_request");
    await saveMapping(deps.db, mapping);
    return c.json(mapping);
  });

  return routes;
}
