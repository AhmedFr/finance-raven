import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig } from "./loadConfig";

const base = { DATABASE_URL: "postgres://u:p@db:5432/x" };

describe("loadConfig", () => {
  it("applies defaults", () => {
    const config = loadConfig(base);
    expect(config).toMatchObject({
      port: 8080,
      origin: "http://localhost:8080",
      rpId: "localhost",
      rpName: "finance-raven",
      cookieSecure: false,
      sessionTtlDays: 30,
      setupToken: null,
      trustProxy: false,
      webDist: null,
      version: "0.1.0",
    });
  });

  it("reads the ECB settings", () => {
    expect(loadConfig(base)).toMatchObject({ ecbSync: true, ecbBaseUrl: "https://www.ecb.europa.eu/stats/eurofxref" });
    const custom = loadConfig({ ...base, ECB_SYNC: "false", ECB_BASE_URL: "http://stub.test/ecb/" });
    expect(custom).toMatchObject({ ecbSync: false, ecbBaseUrl: "http://stub.test/ecb" });
  });

  it("derives origin, rpId and secure cookie from PUBLIC_URL", () => {
    const config = loadConfig({ ...base, PUBLIC_URL: "https://raven.example.test/app", PORT: "3000", SETUP_TOKEN: "abc" });
    expect(config.origin).toBe("https://raven.example.test");
    expect(config.rpId).toBe("raven.example.test");
    expect(config.cookieSecure).toBe(true);
    expect(config.port).toBe(3000);
  });

  it("lets COOKIE_SECURE override and reads optional values", () => {
    const config = loadConfig({
      ...base,
      PUBLIC_URL: "https://raven.example.test",
      COOKIE_SECURE: "false",
      TRUST_PROXY: "true",
      SETUP_TOKEN: "abc",
      WEB_DIST: "/app/web",
      SESSION_TTL_DAYS: "7",
    });
    expect(config).toMatchObject({ cookieSecure: false, trustProxy: true, setupToken: "abc", webDist: "/app/web", sessionTtlDays: 7 });
  });

  it("treats empty values as unset", () => {
    expect(loadConfig({ ...base, PORT: "", PUBLIC_URL: "", SETUP_TOKEN: "" }).port).toBe(8080);
  });

  it("fails with a clear message when DATABASE_URL is missing", () => {
    expect(() => loadConfig({})).toThrow(ConfigError);
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });

  it("defaults the notification settings", () => {
    const config = loadConfig(base);
    expect(config).toMatchObject({
      testHooks: false,
      notifications: { enabled: true, intervalMinutes: 15 },
      vapid: null,
      smtp: null,
    });
  });

  it("reads VAPID and SMTP settings", () => {
    const config = loadConfig({
      ...base,
      VAPID_PUBLIC_KEY: "pub",
      VAPID_PRIVATE_KEY: "priv",
      SMTP_HOST: "mail.test",
      SMTP_PORT: "465",
      SMTP_SECURE: "true",
      SMTP_USER: "u",
      SMTP_PASS: "p",
      NOTIFICATIONS: "false",
      NOTIFY_INTERVAL_MINUTES: "30",
    });
    expect(config.vapid).toEqual({ publicKey: "pub", privateKey: "priv", subject: "mailto:finance-raven@localhost" });
    expect(config.smtp).toEqual({
      host: "mail.test",
      port: 465,
      secure: true,
      user: "u",
      pass: "p",
      from: "finance-raven <notifications@localhost>",
    });
    expect(config.notifications).toEqual({ enabled: false, intervalMinutes: 30 });
  });

  it("uses default SMTP port and no credentials", () => {
    expect(loadConfig({ ...base, SMTP_HOST: "mailpit" }).smtp).toMatchObject({ port: 587, secure: false, user: null, pass: null });
  });

  it("requires both VAPID keys or none", () => {
    expect(() => loadConfig({ ...base, VAPID_PUBLIC_KEY: "pub" })).toThrow(/VAPID_PRIVATE_KEY/);
    expect(() => loadConfig({ ...base, VAPID_PRIVATE_KEY: "priv" })).toThrow(ConfigError);
  });

  it("bounds the notification interval", () => {
    expect(() => loadConfig({ ...base, NOTIFY_INTERVAL_MINUTES: "0" })).toThrow(ConfigError);
    expect(() => loadConfig({ ...base, NOTIFY_INTERVAL_MINUTES: "1441" })).toThrow(ConfigError);
    expect(loadConfig({ ...base, NOTIFY_INTERVAL_MINUTES: "1440" }).notifications.intervalMinutes).toBe(1440);
  });

  describe("SETUP_TOKEN rule", () => {
    it.each(["http://localhost:8080", "http://127.0.0.1:8080", "http://[::1]:8080"])("is optional for %s", (url) => {
      expect(loadConfig({ ...base, PUBLIC_URL: url }).setupToken).toBeNull();
    });

    it("is required for a public host with a French message naming the variable", () => {
      const run = () => loadConfig({ ...base, PUBLIC_URL: "https://raven.example.test" });
      expect(run).toThrow(ConfigError);
      expect(run).toThrow(/SETUP_TOKEN.*PUBLIC_URL/);
    });

    it("is satisfied by a non empty token", () => {
      expect(loadConfig({ ...base, PUBLIC_URL: "https://raven.example.test", SETUP_TOKEN: "abc" }).setupToken).toBe("abc");
    });
  });

  describe("TEST_HOOKS rule", () => {
    it("is accepted on a local host", () => {
      expect(loadConfig({ ...base, TEST_HOOKS: "true" }).testHooks).toBe(true);
    });

    it("is refused on a public host even with a setup token", () => {
      expect(() =>
        loadConfig({ ...base, PUBLIC_URL: "https://raven.example.test", SETUP_TOKEN: "abc", TEST_HOOKS: "true" }),
      ).toThrow(/TEST_HOOKS/);
    });
  });
});
