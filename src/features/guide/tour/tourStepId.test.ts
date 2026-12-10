import { describe, expect, it } from "vitest";
import { TOUR_STEPS } from "./tour.constants";
import { resolveStepIndex } from "./tourStepId";

const desktop = TOUR_STEPS.filter((s) => s.only !== "mobile");
const mobile = TOUR_STEPS.filter((s) => s.only !== "desktop");

describe("resolveStepIndex", () => {
  it("keeps the step by id across layouts", () => {
    expect(resolveStepIndex(desktop, "patrimoine", 6)).toBe(5);
    expect(resolveStepIndex(mobile, "patrimoine", 5)).toBe(6);
  });

  it("falls back to the nearest previous step that exists", () => {
    expect(resolveStepIndex(desktop, "more", 5)).toBe(4);
  });

  it("clamps the index without an id", () => {
    expect(resolveStepIndex(desktop, null, 99)).toBe(desktop.length - 1);
    expect(resolveStepIndex(desktop, null, -2)).toBe(0);
  });
});
