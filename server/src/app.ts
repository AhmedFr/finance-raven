import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { bodyLimit } from "hono/body-limit";
import { csrf } from "hono/csrf";
import { secureHeaders } from "hono/secure-headers";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { createAuthRoutes, requireUser, sessionMiddleware } from "./auth";
import type { AppDeps, AppEnv } from "./app.types";
import { httpErrorCode, jsonError, requestLog } from "./http";
import type { LogWriter } from "./http";
import { createInstanceRoutes } from "./instance";
import { DECLARATIONS_GUARDED_PREFIXES, createDeclarationRoutes } from "./declarations";
import { createFxRoutes } from "./fx";
import { NOTIFICATIONS_GUARDED_PREFIX, createNotificationRoutes, createNotificationServices } from "./notifications";
import { createStateRoutes } from "./state";
import { STATEMENTS_GUARDED_PREFIXES, createStatementsRoutes } from "./statements";
import { createStaticRoutes } from "./static";
import { createTestHookRoutes } from "./testHooks";

const MAX_BODY_BYTES = 10 * 1024 * 1024;

export interface AppOptions {
  log?: LogWriter;
}

export function createApp(deps: AppDeps, options: AppOptions = {}): Hono<AppEnv> {
  const log = options.log ?? ((line: string) => console.log(line));
  const app = new Hono<AppEnv>();

  app.use(secureHeaders());
  app.use(requestLog(log));
  app.use("/api/*", csrf({ origin: deps.config.origin }));
  app.use("/api/*", bodyLimit({ maxSize: MAX_BODY_BYTES, onError: (c) => jsonError(c, 413, "payload_too_large") }));
  app.use("/api/*", sessionMiddleware(deps));

  app.route("/", createInstanceRoutes(deps));
  app.route("/api", createAuthRoutes(deps));
  app.use("/api/state", requireUser);
  app.use("/api/state/*", requireUser);
  app.route("/", createStateRoutes(deps));
  for (const prefix of STATEMENTS_GUARDED_PREFIXES) {
    app.use(prefix, requireUser);
    app.use(`${prefix}/*`, requireUser);
  }
  app.route("/", createStatementsRoutes(deps));
  app.route("/", createFxRoutes(deps));
  for (const prefix of DECLARATIONS_GUARDED_PREFIXES) {
    app.use(prefix, requireUser);
    app.use(`${prefix}/*`, requireUser);
  }
  app.route("/", createDeclarationRoutes(deps));
  const services = deps.notifications ?? createNotificationServices(deps.config);
  app.use(NOTIFICATIONS_GUARDED_PREFIX, requireUser);
  app.use(`${NOTIFICATIONS_GUARDED_PREFIX}/*`, requireUser);
  app.route("/", createNotificationRoutes(deps, services));
  if (deps.config.testHooks) app.route("/", createTestHookRoutes(deps, services));
  app.all("/api/*", (c) => jsonError(c, 404, "not_found"));

  if (deps.config.webDist !== null) app.route("/", createStaticRoutes(deps.config.webDist));

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      return jsonError(c, err.status as ContentfulStatusCode, httpErrorCode(err.status));
    }
    log(JSON.stringify({ level: "error", method: c.req.method, path: c.req.path, message: err.message }));
    return jsonError(c, 500, "internal");
  });

  return app;
}
