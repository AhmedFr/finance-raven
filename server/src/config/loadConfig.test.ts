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
    const config = loadConfig({ ...base, PUBLIC_URL: "https://raven.example.test/app", PORT: "3000" });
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
});
