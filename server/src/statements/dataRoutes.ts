import { Hono } from "hono";
import {
  STATEMENTS_API_PATHS,
  replaceStatementsDataRequestSchema,
} from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { exportStatementsData, replaceStatementsData } from "./dataRepository";
import { parseBody } from "./parseBody";
import { hasDanglingReferences } from "./references";

export function createDataRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(STATEMENTS_API_PATHS.statementsData, async (c) => c.json(await exportStatementsData(deps.db)));

  routes.put(STATEMENTS_API_PATHS.statementsData, requireJson, async (c) => {
    const data = await parseBody(c, replaceStatementsDataRequestSchema);
    if (!data || hasDanglingReferences(data)) return jsonError(c, 400, "invalid_request");
    await deps.db.transaction((tx) => replaceStatementsData(tx, data));
    return c.body(null, 204);
  });

  return routes;
}
