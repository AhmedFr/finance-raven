import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import type { TestDb } from "../../test/testDb";
import { testConfig, testDeps } from "../../test/testConfig";
import type { AppConfig } from "../app.types";
import { createAuthRoutes, requireUser, sessionMiddleware } from "./index";

export interface Clock {
  current: Date;
  now: () => Date;
  advance: (ms: number) => void;
}

export function createClock(start = new Date("2026-01-01T10:00:00Z")): Clock {
  const clock: Clock = {
    current: start,
    now: () => clock.current,
    advance: (ms) => {
      clock.current = new Date(clock.current.getTime() + ms);
    },
  };
  return clock;
}

export interface AuthTestApp {
  app: Hono<AppEnv>;
  deps: AppDeps;
  clock: Clock;
}

export function buildAuthApp(t: TestDb, config: Partial<AppConfig> = {}): AuthTestApp {
  const clock = createClock();
  const deps = testDeps(t.db, { now: clock.now, config: testConfig(config) });
  const app = new Hono<AppEnv>()
    .use("/api/*", sessionMiddleware(deps))
    .route("/api", createAuthRoutes(deps))
    .get("/api/probe", requireUser, (c) => c.json({ email: c.var.user?.email }));
  return { app, deps, clock };
}

export function postJson(app: Hono<AppEnv>, path: string, body: unknown, cookie?: string) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (cookie) headers.cookie = cookie;
  return app.request(path, { method: "POST", headers, body: JSON.stringify(body) });
}

export function cookieFrom(res: Response): string {
  const header = res.headers.get("set-cookie") ?? "";
  return header.split(";")[0] ?? "";
}
