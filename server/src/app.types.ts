import type { Db } from "./db/client";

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
}

export interface AppDeps {
  db: Db;
  config: AppConfig;
  now: () => Date;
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
