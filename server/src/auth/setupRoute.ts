import { createHash, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { users } from "../db/schema";
import { setupRequestSchema } from "./apiContract";
import { jsonError, rateLimited } from "../http";
import { clientIp } from "./clientIp";
import { isUniqueViolation } from "./isUniqueViolation";
import { getOwner } from "./owner";
import { parseJson } from "./parseJson";
import { hashPassword } from "./password";
import type { RateLimiter } from "./rateLimiter";
import { startSession } from "./startSession";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function tokenMatches(expected: string, given: string | undefined): boolean {
  return timingSafeEqual(digest(expected), digest(given ?? ""));
}

export function setupRoute(deps: AppDeps, limiter: RateLimiter): Hono<AppEnv> {
  const app = new Hono<AppEnv>();

  app.post("/setup", async (c) => {
    const ip = clientIp(c, deps.config);
    const body = await parseJson(c, setupRequestSchema);
    if (!body) return jsonError(c, 400, "invalid_request");
    const slot = limiter.reserve(ip);
    if (slot.retryAfterSeconds !== null) return rateLimited(c, slot.retryAfterSeconds);
    const expected = deps.config.setupToken;
    if (expected && !tokenMatches(expected, body.setupToken)) return jsonError(c, 403, "setup_token_invalid");
    slot.release();
    if (await getOwner(deps.db)) return jsonError(c, 409, "setup_done");
    const passwordHash = await hashPassword(body.password);
    try {
      const [owner] = await deps.db.insert(users).values({ email: body.email, passwordHash }).returning({ id: users.id, email: users.email });
      if (!owner) throw new Error("owner not created");
      return await startSession(c, deps, owner, 201);
    } catch (error) {
      if (isUniqueViolation(error)) return jsonError(c, 409, "setup_done");
      throw error;
    }
  });

  return app;
}
