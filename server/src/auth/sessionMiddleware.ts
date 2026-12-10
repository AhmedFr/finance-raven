import type { MiddlewareHandler } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { readSessionToken, writeSessionCookie } from "./sessionCookie";
import { findSession } from "./sessions";

export function sessionMiddleware(deps: AppDeps): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const token = readSessionToken(c);
    const found = token ? await findSession(deps, token).catch(() => null) : null;
    c.set("user", found?.user ?? null);
    if (token && found?.refreshed) writeSessionCookie(c, deps.config, token);
    await next();
  };
}
