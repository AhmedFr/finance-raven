import { Hono } from "hono";
import { z } from "zod";
import { STATEMENTS_API_PATHS } from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError } from "../http";
import { listRates } from "./ecbRepository";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const rangeSchema = z.object({ from: isoDate, to: isoDate }).refine((r) => r.from <= r.to);

export function createFxRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(STATEMENTS_API_PATHS.fxRates, async (c) => {
    const range = rangeSchema.safeParse({ from: c.req.query("from"), to: c.req.query("to") });
    if (!range.success) return jsonError(c, 400, "invalid_request");
    return c.json({ rates: await listRates(deps.db, range.data.from, range.data.to) });
  });

  return routes;
}
