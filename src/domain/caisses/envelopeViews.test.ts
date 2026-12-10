import { describe, expect, it } from "vitest";
import { envelopeViews } from "./envelopeViews";
import { alloc, env } from "./testing";

describe("envelopeViews", () => {
  it("sorts, sums and computes progress", () => {
    const views = envelopeViews(
      [env("b", 1, { goal: 200 }), env("a", 0, { goal: 0 }), env("c", 2)],
      [alloc({ envelopeId: "b", amount: 50, date: "2026-12-01" }), alloc({ envelopeId: "a", amount: 5 })],
      "2026-12-10",
    );
    expect(views.map((v) => v.envelope.id)).toEqual(["a", "b", "c"]);
    expect(views.map((v) => v.balance)).toEqual([5, 50, 0]);
    expect(views.map((v) => v.progress)).toEqual([null, 0.25, null]);
    expect(views[1].projection.date).not.toBeNull();
    expect(views[0].projection.monthlyPace).toBe(3.9);
  });
});
