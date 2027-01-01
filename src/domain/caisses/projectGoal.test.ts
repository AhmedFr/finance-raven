import { describe, expect, it } from "vitest";
import { projectGoal } from "./projectGoal";
import { alloc } from "./testing";

const today = "2026-12-10";

describe("projectGoal", () => {
  it("reports a reached goal without a date", () => {
    const p = projectGoal({ goal: 100, balance: 100, allocations: [alloc({ date: "2026-12-01", amount: 50 })], today });
    expect(p.reached).toBe(true);
    expect(p.date).toBeNull();
  });
  it("has no date without a goal", () => {
    const p = projectGoal({ goal: null, balance: 10, allocations: [alloc({ date: "2026-12-01", amount: 50 })], today });
    expect(p).toMatchObject({ reached: false, date: null });
    expect(p.monthlyPace).toBeGreaterThan(0);
  });
  it("has no date without a pace", () => {
    expect(projectGoal({ goal: 100, balance: 10, allocations: [], today })).toEqual({ reached: false, monthlyPace: 0, date: null, basis: null, until: null });
    const negative = projectGoal({ goal: 100, balance: 10, allocations: [alloc({ date: "2026-12-01", amount: -5 })], today });
    expect(negative.date).toBeNull();
  });
  it("uses at least 30 days", () => {
    const p = projectGoal({ goal: 130, balance: 100, allocations: [alloc({ date: "2026-12-09", amount: 30 })], today });
    expect(p.monthlyPace).toBe(30.44);
    expect(p).toMatchObject({ date: "2027-01-09", basis: "pace", until: null });
  });
  it("computes the pace over the days since the earliest allocation", () => {
    const p = projectGoal({
      goal: 1000, balance: 400,
      allocations: [alloc({ date: "2026-10-11", amount: 100 }), alloc({ date: "2026-12-01", amount: 200 })],
      today,
    });
    expect(p.monthlyPace).toBe(Math.round((300 / 60) * 30.4375 * 100) / 100);
    expect(p.date).toBe("2027-04-09");
  });
  it("ignores openings and allocations older than 91 days", () => {
    const p = projectGoal({
      goal: 1000, balance: 400,
      allocations: [alloc({ date: "2026-12-01", amount: 5000, origin: "opening" }), alloc({ date: "2026-09-09", amount: 900 }), alloc({ date: "2026-12-11", amount: 900 })],
      today,
    });
    expect(p).toEqual({ reached: false, monthlyPace: 0, date: null, basis: null, until: null });
  });
  it("caps the window at 91 days", () => {
    const p = projectGoal({ goal: 1000, balance: 0, allocations: [alloc({ date: "2026-09-11", amount: 90 })], today });
    expect(p.monthlyPace).toBe(30.44);
  });
});
