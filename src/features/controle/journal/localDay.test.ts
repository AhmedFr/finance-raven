import { describe, expect, it } from "vitest";
import { localDay } from "./localDay";

describe("localDay", () => {
  it("matches the local calendar day of the instant", () => {
    const at = "2026-12-09T23:30:00.000Z";
    const d = new Date(at);
    expect(localDay(at)).toBe(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  });
  it("falls back to the raw date part for an invalid instant", () => {
    expect(localDay("2026-12-09-oops")).toBe("2026-12-09");
  });
});
