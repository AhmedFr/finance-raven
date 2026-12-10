import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";

let h: Harness;
beforeAll(async () => {
  h = await createHarness();
});
afterAll(async () => {
  await h.t.close();
});

const JSON_HEADERS = { "content-type": "application/json" };

describe("statements routes without a session", () => {
  it.each([
    ["GET", "/api/accounts"],
    ["PUT", "/api/accounts/a1"],
    ["DELETE", "/api/accounts/a1"],
    ["GET", "/api/statements"],
    ["POST", "/api/statements/import"],
    ["GET", "/api/statements/s1/file"],
    ["GET", "/api/transactions"],
    ["PATCH", "/api/transactions"],
    ["GET", "/api/balances"],
    ["GET", "/api/mappings"],
    ["PUT", "/api/mappings/m1"],
    ["GET", "/api/fx/rates?from=2026-11-01&to=2026-11-30"],
    ["GET", "/api/statements-data"],
    ["PUT", "/api/statements-data"],
  ])("%s %s answers 401", async (method, path) => {
    const res = await h.app.request(path, { method, headers: JSON_HEADERS, body: method === "GET" || method === "DELETE" ? undefined : "{}" });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
  });
});
