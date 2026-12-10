import { afterEach, describe, expect, it, vi } from "vitest";
import { supportsPasskeys } from "./supportsPasskeys";

afterEach(() => vi.unstubAllGlobals());

describe("supportsPasskeys", () => {
  it("is false without the WebAuthn API", () => {
    vi.stubGlobal("PublicKeyCredential", undefined);
    expect(supportsPasskeys()).toBe(false);
  });

  it("is true when the browser exposes PublicKeyCredential", () => {
    vi.stubGlobal("PublicKeyCredential", function PublicKeyCredential() {});
    expect(supportsPasskeys()).toBe(true);
  });
});
