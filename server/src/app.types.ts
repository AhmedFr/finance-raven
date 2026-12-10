import type { Db } from "./db/client";
import type { NotificationServices } from "./notifications/notifications.types";

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string | null;
  pass: string | null;
  from: string;
}

export interface NotificationsConfig {
  enabled: boolean;
  intervalMinutes: number;
}

export interface AppConfig {
  port: number;
  databaseUrl: string;
  publicUrl: URL;
  origin: string;
  rpId: string;
  rpName: string;
  cookieSecure: boolean;
  sessionTtlDays: number;
  setupToken: string | null;
  trustProxy: boolean;
  webDist: string | null;
  migrationsDir: string;
  version: string;
  ecbSync: boolean;
  ecbBaseUrl: string;
  testHooks: boolean;
  notifications: NotificationsConfig;
  vapid: VapidConfig | null;
  smtp: SmtpConfig | null;
}

export interface AppDeps {
  db: Db;
  config: AppConfig;
  now: () => Date;
  notifications?: NotificationServices;
}

export interface CurrentUser {
  id: string;
  email: string;
}

export interface AppEnv {
  Variables: {
    user: CurrentUser | null;
  };
}
