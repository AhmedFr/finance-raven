import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => vi.restoreAllMocks());

describe("instance facade", () => {
  it("registers no browser listener and performs no request when imported", async () => {
    vi.resetModules();
    const windowListener = vi.spyOn(window, "addEventListener");
    const documentListener = vi.spyOn(document, "addEventListener");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await import("./index");
    expect(windowListener).not.toHaveBeenCalled();
    expect(documentListener).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("does not load the session module until a session function is called", async () => {
    vi.resetModules();
    const windowListener = vi.spyOn(window, "addEventListener");
    const facade = await import("./index");
    expect(typeof facade.startInstance).toBe("function");
    expect(windowListener).not.toHaveBeenCalled();
  });
});
