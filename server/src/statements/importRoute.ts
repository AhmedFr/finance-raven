import type { Context } from "hono";
import { commitImportRequestSchema } from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { isUniqueViolation } from "../auth/isUniqueViolation";
import { jsonError } from "../http";
import { accountExists } from "./accountsRepository";
import { decodeFile } from "./decodeFile";
import type { StoredFile } from "./fileRepository";
import { commitImport } from "./importRepository";
import { parseBody } from "./parseBody";

export function createImportRoute(deps: AppDeps) {
  return async (c: Context<AppEnv>) => {
    const request = await parseBody(c, commitImportRequestSchema);
    if (!request) return jsonError(c, 400, "invalid_request");
    const accountId = request.statement.accountId;
    const consistent =
      request.transactions.every((t) => t.accountId === accountId) &&
      request.balances.every((b) => b.accountId === accountId);
    if (!consistent || !(await accountExists(deps.db, accountId))) return jsonError(c, 400, "invalid_request");

    let stored: StoredFile | null = null;
    if (request.file) {
      const decoded = decodeFile(request.file.base64);
      if (!decoded.ok) {
        return decoded.reason === "too_large" ? jsonError(c, 413, "payload_too_large") : jsonError(c, 400, "invalid_request");
      }
      if (decoded.sha256 !== request.statement.sha256) return jsonError(c, 400, "invalid_request");
      stored = { bytes: decoded.bytes, mime: request.file.mime, size: decoded.bytes.length, sha256: decoded.sha256 };
    }

    try {
      return c.json(await commitImport(deps.db, request, stored));
    } catch (error) {
      if (isUniqueViolation(error)) return jsonError(c, 409, "conflict");
      throw error;
    }
  };
}
