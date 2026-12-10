import { describe, expect, it } from "vitest";
import { defaultGuide } from "../domain/guide";
import { fillGuide } from "./fillGuide";

describe("fillGuide", () => {
  it("returns the default for missing or non-object values", () => {
    expect(fillGuide(undefined)).toEqual(defaultGuide());
    expect(fillGuide(null)).toEqual(defaultGuide());
    expect(fillGuide("x")).toEqual(defaultGuide());
  });

  it("keeps a valid guide untouched", () => {
    const guide = { skippedSteps: ["budget" as const], checklistHidden: true, tour: "done" as const, hiddenIntros: ["accueil"] };
    expect(fillGuide(guide)).toEqual(guide);
  });

  it("falls back field by field", () => {
    const filled = fillGuide({ skippedSteps: ["budget", "nope", 3, "budget"], checklistHidden: "yes", tour: "soon", hiddenIntros: ["a", 4, "a"] });
    expect(filled).toEqual({ skippedSteps: ["budget"], checklistHidden: false, tour: "unseen", hiddenIntros: ["a"] });
    expect(fillGuide({ skippedSteps: "x", hiddenIntros: 1, tour: "later" })).toEqual({ ...defaultGuide(), tour: "later" });
  });

  it("returns fresh arrays", () => {
    expect(fillGuide(null).skippedSteps).not.toBe(fillGuide(null).skippedSteps);
  });
});
