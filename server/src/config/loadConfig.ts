import { z } from "zod";
import type { AppConfig } from "../app.types";
import { SOURCE_MIGRATIONS_DIR } from "../db/migrationsDir";
import {
  DEFAULT_ECB_BASE_URL,
  DEFAULT_NOTIFY_INTERVAL_MINUTES,
  DEFAULT_PORT,
  DEFAULT_RP_NAME,
  DEFAULT_SESSION_TTL_DAYS,
  DEFAULT_SMTP_FROM,
  DEFAULT_SMTP_PORT,
  DEFAULT_VAPID_SUBJECT,
  DEFAULT_VERSION,
  LOCAL_HOSTNAMES,
  MAX_NOTIFY_INTERVAL_MINUTES,
} from "./config.constants";

const flag = z.enum(["true", "false", "1", "0"]).transform((v) => v === "true" || v === "1");
const optional = (value: unknown) => (value === "" ? undefined : value);

const envSchema = z.object({
  DATABASE_URL: z.string({ error: "variable obligatoire" }).min(1, "variable obligatoire"),
  PORT: z.preprocess(optional, z.coerce.number().int().min(1).max(65535).default(DEFAULT_PORT)),
  PUBLIC_URL: z.preprocess(optional, z.url().optional()),
  RP_NAME: z.preprocess(optional, z.string().default(DEFAULT_RP_NAME)),
  COOKIE_SECURE: z.preprocess(optional, flag.optional()),
  SESSION_TTL_DAYS: z.preprocess(optional, z.coerce.number().int().min(1).default(DEFAULT_SESSION_TTL_DAYS)),
  SETUP_TOKEN: z.preprocess(optional, z.string().optional()),
  TRUST_PROXY: z.preprocess(optional, flag.default(false)),
  WEB_DIST: z.preprocess(optional, z.string().optional()),
  MIGRATIONS_DIR: z.preprocess(optional, z.string().default(SOURCE_MIGRATIONS_DIR)),
  APP_VERSION: z.preprocess(optional, z.string().default(DEFAULT_VERSION)),
  ECB_SYNC: z.preprocess(optional, flag.default(true)),
  ECB_BASE_URL: z.preprocess(optional, z.url().default(DEFAULT_ECB_BASE_URL)),
  VAPID_PUBLIC_KEY: z.preprocess(optional, z.string().optional()),
  VAPID_PRIVATE_KEY: z.preprocess(optional, z.string().optional()),
  VAPID_SUBJECT: z.preprocess(optional, z.string().default(DEFAULT_VAPID_SUBJECT)),
  SMTP_HOST: z.preprocess(optional, z.string().optional()),
  SMTP_PORT: z.preprocess(optional, z.coerce.number().int().min(1).max(65535).default(DEFAULT_SMTP_PORT)),
  SMTP_SECURE: z.preprocess(optional, flag.default(false)),
  SMTP_USER: z.preprocess(optional, z.string().optional()),
  SMTP_PASS: z.preprocess(optional, z.string().optional()),
  SMTP_FROM: z.preprocess(optional, z.string().default(DEFAULT_SMTP_FROM)),
  NOTIFICATIONS: z.preprocess(optional, flag.default(true)),
  NOTIFY_INTERVAL_MINUTES: z.preprocess(
    optional,
    z.coerce.number().int().min(1).max(MAX_NOTIFY_INTERVAL_MINUTES).default(DEFAULT_NOTIFY_INTERVAL_MINUTES),
  ),
  TEST_HOOKS: z.preprocess(optional, flag.default(false)),
});

export class ConfigError extends Error {}

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `${i.path.join(".") || "env"}: ${i.message}`).join("; ");
    throw new ConfigError(`Configuration invalide (${details})`);
  }
  const e = parsed.data;
  const publicUrl = new URL(e.PUBLIC_URL ?? `http://localhost:${e.PORT}`);
  const isLocal = (LOCAL_HOSTNAMES as readonly string[]).includes(publicUrl.hostname);
  if (!isLocal && !e.SETUP_TOKEN) {
    throw new ConfigError(
      `Configuration invalide (SETUP_TOKEN: variable obligatoire quand PUBLIC_URL n'est pas locale (${publicUrl.hostname}). Définis SETUP_TOKEN avec une valeur secrète longue, par exemple le résultat de "openssl rand -hex 32".)`,
    );
  }
  if (!isLocal && e.TEST_HOOKS) {
    throw new ConfigError(
      `Configuration invalide (TEST_HOOKS: interdit quand PUBLIC_URL n'est pas locale (${publicUrl.hostname}). Retire TEST_HOOKS : ces routes sont réservées aux tests.)`,
    );
  }
  if (Boolean(e.VAPID_PUBLIC_KEY) !== Boolean(e.VAPID_PRIVATE_KEY)) {
    throw new ConfigError(
      "Configuration invalide (VAPID_PUBLIC_KEY et VAPID_PRIVATE_KEY vont ensemble : définis les deux, ou aucune. Génère la paire avec pnpm vapid:keys.)",
    );
  }
  return {
    port: e.PORT,
    databaseUrl: e.DATABASE_URL,
    publicUrl,
    origin: publicUrl.origin,
    rpId: publicUrl.hostname,
    rpName: e.RP_NAME,
    cookieSecure: e.COOKIE_SECURE ?? publicUrl.protocol === "https:",
    sessionTtlDays: e.SESSION_TTL_DAYS,
    setupToken: e.SETUP_TOKEN ?? null,
    trustProxy: e.TRUST_PROXY,
    webDist: e.WEB_DIST ?? null,
    migrationsDir: e.MIGRATIONS_DIR,
    version: e.APP_VERSION,
    ecbSync: e.ECB_SYNC,
    ecbBaseUrl: e.ECB_BASE_URL.replace(/\/+$/, ""),
    testHooks: e.TEST_HOOKS,
    notifications: { enabled: e.NOTIFICATIONS, intervalMinutes: e.NOTIFY_INTERVAL_MINUTES },
    vapid:
      e.VAPID_PUBLIC_KEY && e.VAPID_PRIVATE_KEY
        ? { publicKey: e.VAPID_PUBLIC_KEY, privateKey: e.VAPID_PRIVATE_KEY, subject: e.VAPID_SUBJECT }
        : null,
    smtp: e.SMTP_HOST
      ? {
          host: e.SMTP_HOST,
          port: e.SMTP_PORT,
          secure: e.SMTP_SECURE,
          user: e.SMTP_USER ?? null,
          pass: e.SMTP_PASS ?? null,
          from: e.SMTP_FROM,
        }
      : null,
  };
}
