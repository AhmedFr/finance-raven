import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { loginRoutes } from "./loginRoutes";
import { passkeyListRoutes } from "./passkeyListRoutes";
import { passkeyLoginRoutes } from "./passkeyLoginRoutes";
import { passkeyRegisterRoutes } from "./passkeyRegisterRoutes";
import { createRateLimiter } from "./rateLimiter";
import { setupRoute } from "./setupRoute";

export function createAuthRoutes(deps: AppDeps): Hono<AppEnv> {
  const limiter = createRateLimiter(deps.now);
  return new Hono<AppEnv>()
    .route("/", setupRoute(deps, limiter))
    .route("/", loginRoutes(deps, limiter))
    .route("/", passkeyRegisterRoutes(deps))
    .route("/", passkeyLoginRoutes(deps, limiter))
    .route("/", passkeyListRoutes(deps));
}
