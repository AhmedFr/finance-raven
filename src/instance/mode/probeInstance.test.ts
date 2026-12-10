import { afterEach, describe, expect, it, vi } from "vitest";
import { instanceInfo, jsonResponse } from "../testing/instanceFixtures";
import { probeInstance } from "./probeInstance";

afterEach(() => vi.useRealTimers());

describe("probeInstance", () => {
  it("returns the info of a real instance", async () => {
    const info = instanceInfo({ setupRequired: true });
    const fetch = vi.fn(async () => jsonResponse(info));
    expect(await probeInstance({ fetch })).toEqual(info);
    expect(fetch).toHaveBeenCalledWith("/api/instance", expect.objectContaining({ credentials: "same-origin" }));
  });

  it("returns null for an HTML 200", async () => {
    const fetch = vi.fn(async () => new Response("<!doctype html>", { status: 200, headers: { "Content-Type": "text/html" } }));
    expect(await probeInstance({ fetch })).toBeNull();
  });

  it("returns null for JSON with a wrong shape", async () => {
    const fetch = vi.fn(async () => jsonResponse({ app: "other", mode: "instance" }));
    expect(await probeInstance({ fetch })).toBeNull();
  });

  it("returns null on a network error", async () => {
    const fetch = vi.fn(async () => Promise.reject(new TypeError("down")));
    expect(await probeInstance({ fetch })).toBeNull();
  });

  it("returns null after the timeout", async () => {
    vi.useFakeTimers();
    const fetch = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")))),
    );
    const result = probeInstance({ fetch: fetch as typeof globalThis.fetch });
    await vi.advanceTimersByTimeAsync(1499);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(await result).toBeNull();
  });
});
