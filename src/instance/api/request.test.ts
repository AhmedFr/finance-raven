import { describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../testing/instanceFixtures";
import { isApiError } from "./apiError";
import { createInstanceApi } from "./createInstanceApi";

const api = (fetch: typeof globalThis.fetch) => createInstanceApi(fetch);

describe("request wrapper", () => {
  it("maps a 4xx JSON body to an ApiError", async () => {
    const fetch = vi.fn(async () => jsonResponse({ error: "rate_limited", retryAfterSeconds: 120 }, { status: 429 }));
    const error = await api(fetch).login({ email: "a@example.test", password: "x" }).catch((e: unknown) => e);
    expect(isApiError(error)).toBe(true);
    expect(error).toMatchObject({ status: 429, code: "rate_limited", retryAfterSeconds: 120 });
  });

  it("maps a fetch failure to code network", async () => {
    const fetch = vi.fn(async () => Promise.reject(new TypeError("offline")));
    await expect(api(fetch).getState()).rejects.toMatchObject({ status: 0, code: "network" });
  });

  it("falls back to a code from the status when the body is not JSON", async () => {
    const fetch = vi.fn(async () => new Response("nope", { status: 401 }));
    await expect(api(fetch).getState()).rejects.toMatchObject({ status: 401, code: "unauthorized" });
  });

  it("returns a conflict as a result of putState", async () => {
    const current = { revision: 4, schemaVersion: 3, data: null, updatedAt: null };
    const fetch = vi.fn(async () => jsonResponse({ error: "conflict", current }, { status: 409 }));
    const result = await api(fetch).putState({ baseRevision: 1, schemaVersion: 3, data: {} as never });
    expect(result).toEqual({ kind: "conflict", current });
  });

  it("sends the raw text on import", async () => {
    const fetch = vi.fn(async (_u: RequestInfo | URL, _i?: RequestInit) => jsonResponse({ revision: 2, schemaVersion: 3, data: null, updatedAt: null }));
    await api(fetch).importState('{"a":1}');
    expect(fetch.mock.calls[0][1]).toMatchObject({ method: "POST", body: '{"a":1}' });
  });
});
