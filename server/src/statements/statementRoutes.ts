import { Hono } from "hono";
import { STATEMENTS_API_PATHS } from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { asciiName, encodeRfc5987, safeMime } from "./downloadHeaders";
import { readFile } from "./fileRepository";
import { createImportRoute } from "./importRoute";
import { listStatements, statementFileName } from "./listRepository";

export function createStatementRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(STATEMENTS_API_PATHS.statements, async (c) => c.json({ statements: await listStatements(deps.db) }));

  routes.post(STATEMENTS_API_PATHS.statementsImport, requireJson, createImportRoute(deps));

  routes.get("/api/statements/:id/file", async (c) => {
    const id = c.req.param("id");
    const file = await readFile(deps.db, id);
    if (!file) return jsonError(c, 404, "not_found");
    const fileName = (await statementFileName(deps.db, id)) ?? "releve";
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        "Content-Type": safeMime(file.mime),
        "Content-Length": String(file.size),
        "Content-Disposition": `attachment; filename="${asciiName(fileName)}"; filename*=UTF-8''${encodeRfc5987(fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });

  return routes;
}
