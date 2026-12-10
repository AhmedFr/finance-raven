import { describe, expect, it } from "vitest";
import { localClock } from "./localClock";

describe("localClock", () => {
  it("converts winter time for Paris", () => {
    expect(localClock(new Date("2026-12-14T07:30:00Z"), "Europe/Paris")).toEqual({ date: "2026-12-14", time: "08:30", weekday: 1 });
  });

  it("converts summer time for Paris", () => {
    expect(localClock(new Date("2026-07-14T07:30:00Z"), "Europe/Paris")).toEqual({ date: "2026-07-14", time: "09:30", weekday: 2 });
  });

  it("changes day across the date line", () => {
    const now = new Date("2026-12-14T23:30:00Z");
    expect(localClock(now, "Europe/Paris")).toEqual({ date: "2026-12-15", time: "00:30", weekday: 2 });
    expect(localClock(now, "America/New_York")).toEqual({ date: "2026-12-14", time: "18:30", weekday: 1 });
    expect(localClock(now, "Pacific/Auckland")).toEqual({ date: "2026-12-15", time: "12:30", weekday: 2 });
  });

  it("handles the spring DST jump", () => {
    expect(localClock(new Date("2026-03-29T00:59:00Z"), "Europe/Paris").time).toBe("01:59");
    expect(localClock(new Date("2026-03-29T01:00:00Z"), "Europe/Paris").time).toBe("03:00");
  });

  it("handles the autumn DST fallback", () => {
    expect(localClock(new Date("2026-10-25T00:30:00Z"), "Europe/Paris").time).toBe("02:30");
    expect(localClock(new Date("2026-10-25T01:30:00Z"), "Europe/Paris").time).toBe("02:30");
    expect(localClock(new Date("2026-10-25T02:00:00Z"), "Europe/Paris").time).toBe("03:00");
  });

  it("renders midnight as 00:00", () => {
    expect(localClock(new Date("2026-12-14T23:00:00Z"), "Europe/Paris").time).toBe("00:00");
  });

  it("returns Sunday as 0", () => {
    expect(localClock(new Date("2026-12-13T12:00:00Z"), "Europe/Paris").weekday).toBe(0);
  });
});
