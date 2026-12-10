import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { purgeExpired } from "./auth";
import type { AppDeps } from "./app.types";
import { startEcbScheduler } from "./fx";
import { createNotificationServices, startNotificationScheduler } from "./notifications";
import { ConfigError, loadConfig, smtpWarning } from "./config";
import { createDb } from "./db/client";
import { runMigrations } from "./db/migrate";

const PURGE_INTERVAL_MS = 60 * 60 * 1000;

async function main(): Promise<void> {
  const config = loadConfig(process.env);
  const warning = smtpWarning(config);
  if (warning) console.warn(JSON.stringify(warning));
  const handle = createDb(config.databaseUrl);
  await runMigrations(handle.db, config.migrationsDir);
  const deps: AppDeps = { db: handle.db, config, now: () => new Date(), notifications: createNotificationServices(config) };
  const app = createApp(deps);
  const server = serve({ fetch: app.fetch, port: config.port });
  const purge = setInterval(() => {
    purgeExpired(deps).catch((err: unknown) => console.error("purge failed", err));
  }, PURGE_INTERVAL_MS);
  purge.unref();
  const stopEcb = startEcbScheduler(deps);
  const stopNotifications = startNotificationScheduler(deps, deps.notifications ?? createNotificationServices(config));
  console.log(JSON.stringify({ level: "info", message: "listening", port: config.port, origin: config.origin }));

  let closing = false;
  const shutdown = (): void => {
    if (closing) return;
    closing = true;
    clearInterval(purge);
    stopEcb();
    stopNotifications();
    server.close(() => {
      handle.close().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((err: unknown) => {
  console.error(err instanceof ConfigError ? err.message : err);
  process.exit(1);
});
