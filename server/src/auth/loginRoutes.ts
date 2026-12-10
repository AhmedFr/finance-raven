import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { loginRequestSchema } from "./apiContract";
import { jsonError, rateLimited } from "../http";
import { clientIp } from "./clientIp";
import { findOwnerByEmail } from "./owner";
import { parseJson } from "./parseJson";
import { verifyAgainstDummy, verifyPassword } from "./password";
import type { RateLimiter } from "./rateLimiter";
import { clearSessionCookie, readSessionToken } from "./sessionCookie";
import { deleteSession } from "./sessions";
import { startSession } from "./startSession";

export function loginRoutes(deps: AppDeps, limiter: RateLimiter): Hono<AppEnv> {
  const app = new Hono<AppEnv>();

  app.post("/auth/login", async (c) => {
    const ip = clientIp(c, deps.config);
    const body = await parseJson(c, loginRequestSchema);
    if (!body) return jsonError(c, 400, "invalid_request");
    const slot = limiter.reserve(ip);
    if (slot.retryAfterSeconds !== null) return rateLimited(c, slot.retryAfterSeconds);
    const owner = await findOwnerByEmail(deps.db, body.email);
    const valid = owner ? await verifyPassword(body.password, owner.passwordHash) : await verifyAgainstDummy(body.password);
    if (!owner || !valid) return jsonError(c, 401, "invalid_credentials");
    slot.release();
    limiter.clear(ip);
    return startSession(c, deps, { id: owner.id, email: owner.email }, 200);
  });

  app.post("/auth/logout", async (c) => {
    const token = readSessionToken(c);
    if (token) await deleteSession(deps, token);
    clearSessionCookie(c, deps.config);
    return c.body(null, 204);
  });

  return app;
}
