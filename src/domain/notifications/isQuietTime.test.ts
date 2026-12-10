import { describe, expect, it } from "vitest";
import { isQuietTime } from "./isQuietTime";

describe("isQuietTime", () => {
  const night = { start: "21:00", end: "08:00" };

  it("is never quiet without quiet hours", () => {
    expect(isQuietTime(null, "03:00")).toBe(false);
  });

  it("covers an overnight window", () => {
    expect(isQuietTime(night, "23:30")).toBe(true);
    expect(isQuietTime(night, "00:00")).toBe(true);
    expect(isQuietTime(night, "07:59")).toBe(true);
    expect(isQuietTime(night, "12:00")).toBe(false);
  });

  it("includes the start and excludes the end", () => {
    expect(isQuietTime(night, "21:00")).toBe(true);
    expect(isQuietTime(night, "20:59")).toBe(false);
    expect(isQuietTime(night, "08:00")).toBe(false);
  });

  it("covers a same day window", () => {
    const lunch = { start: "12:00", end: "14:00" };
    expect(isQuietTime(lunch, "12:00")).toBe(true);
    expect(isQuietTime(lunch, "13:59")).toBe(true);
    expect(isQuietTime(lunch, "14:00")).toBe(false);
    expect(isQuietTime(lunch, "11:59")).toBe(false);
  });

  it("is never quiet when start equals end", () => {
    expect(isQuietTime({ start: "08:00", end: "08:00" }, "08:00")).toBe(false);
    expect(isQuietTime({ start: "08:00", end: "08:00" }, "03:00")).toBe(false);
  });
});
