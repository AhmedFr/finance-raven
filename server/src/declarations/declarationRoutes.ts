import { Hono } from "hono";
import { DECLARATIONS_API_PATHS } from "../../../src/instance/api/declarationsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { asciiName, encodeRfc5987, safeMime } from "../statements/downloadHeaders";
import { deleteProof, listProofs, readProof } from "./proofRepository";
import { createUploadRoute } from "./uploadRoute";

export function createDeclarationRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.post(DECLARATIONS_API_PATHS.proofs, requireJson, createUploadRoute(deps));

  routes.get(DECLARATIONS_API_PATHS.proofs, async (c) => c.json({ proofs: await listProofs(deps.db) }));

  routes.get("/api/declarations/proofs/:id", async (c) => {
    const proof = await readProof(deps.db, c.req.param("id"));
    if (!proof) return jsonError(c, 404, "not_found");
    return new Response(new Uint8Array(proof.bytes), {
      headers: {
        "Content-Type": safeMime(proof.mime),
        "Content-Length": String(proof.size),
        "Content-Disposition": `attachment; filename="${asciiName(proof.fileName)}"; filename*=UTF-8''${encodeRfc5987(proof.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });

  routes.delete("/api/declarations/proofs/:id", async (c) => {
    const removed = await deleteProof(deps.db, c.req.param("id"));
    return removed ? c.body(null, 204) : jsonError(c, 404, "not_found");
  });

  return routes;
}
