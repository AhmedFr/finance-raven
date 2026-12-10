import { describe, expect, it } from "vitest";
import { rememberInstanceMode, resolveInitialMode } from "./resolveInitialMode";

const storage = (items: Record<string, string>) => ({ getItem: (k: string) => items[k] ?? null });

describe("resolveInitialMode", () => {
  it("returns instance when remembered", () => {
    expect(resolveInitialMode(storage({ "finance-raven:mode": "instance", "finance-raven:v1": "{}" }))).toBe("instance");
  });
  it("returns local when the local key exists", () => {
    expect(resolveInitialMode(storage({ "finance-raven:v1": "{}" }))).toBe("local");
  });
  it("returns unknown on a fresh browser", () => {
    expect(resolveInitialMode(storage({}))).toBe("unknown");
  });
  it("remembers the instance mode", () => {
    const items: Record<string, string> = {};
    rememberInstanceMode({ setItem: (k, v) => void (items[k] = v) });
    expect(items).toEqual({ "finance-raven:mode": "instance" });
  });
});
