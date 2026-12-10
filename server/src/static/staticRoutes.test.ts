import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";

let dir: string;
let h: Harness;
beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "raven-web-"));
  mkdirSync(join(dir, "assets"));
  writeFileSync(join(dir, "index.html"), "<!doctype html><title>raven</title>");
  writeFileSync(join(dir, "sw.js"), "self.skipWaiting()");
  writeFileSync(join(dir, "assets", "app-abc123.js"), "console.log(1)");
  h = await createHarness({ webDist: dir });
});
afterAll(async () => {
  await h.t.close();
  rmSync(dir, { recursive: true, force: true });
});

describe("static routes", () => {
  it("serves index.html at the root with revalidation", async () => {
    const res = await h.app.request("/");
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("<title>raven</title>");
    expect(res.headers.get("cache-control")).toBe("no-cache");
  });

  it("falls back to index.html for SPA paths", async () => {
    const res = await h.app.request("/reglages");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(await res.text()).toContain("<title>raven</title>");
    expect(res.headers.get("cache-control")).toBe("no-cache");
  });

  it("caches hashed assets for a year", async () => {
    const res = await h.app.request("/assets/app-abc123.js");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
  });

  it("does not cache the service worker", async () => {
    const res = await h.app.request("/sw.js");
    expect(res.headers.get("cache-control")).toBe("no-cache");
  });

  it("does not turn a missing asset into index.html", async () => {
    const res = await h.app.request("/assets/missing.js");
    expect(res.status).toBe(404);
  });

  it("answers unknown API paths with JSON 404", async () => {
    const res = await h.app.request("/api/unknown");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not_found" });
  });

  it("sets secure headers", async () => {
    const res = await h.app.request("/");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });
});
