import type { Context } from "hono";
import { uploadProofRequestSchema } from "../../../src/instance/api/declarationsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError } from "../http";
import { parseBody } from "../statements/parseBody";
import { decodeProof } from "./decodeProof";
import { matchesMime } from "./matchesMime";
import { upsertProof } from "./proofRepository";

export function createUploadRoute(deps: AppDeps) {
  return async (c: Context<AppEnv>) => {
    const request = await parseBody(c, uploadProofRequestSchema);
    if (!request) return jsonError(c, 400, "invalid_request");
    const decoded = decodeProof(request.base64);
    if (!decoded.ok) {
      return decoded.reason === "too_large" ? jsonError(c, 413, "payload_too_large") : jsonError(c, 400, "invalid_request");
    }
    if (!matchesMime(request.mime, decoded.bytes)) return jsonError(c, 400, "invalid_request");
    const stored = await upsertProof(deps.db, {
      declarationId: request.declarationId,
      fileName: request.fileName,
      mime: request.mime,
      size: decoded.bytes.length,
      sha256: decoded.sha256,
      bytes: decoded.bytes,
      uploadedAt: deps.now(),
    });
    return c.json(stored);
  };
}
