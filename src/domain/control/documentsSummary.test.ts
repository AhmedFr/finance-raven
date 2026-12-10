import { describe, expect, it } from "vitest";
import { documentsSummary } from "./documentsSummary";
import { makeStatement } from "./control.fixtures";

describe("documentsSummary", () => {
  it("counts statements with and without file", () => {
    const a = makeStatement({ id: "a", hasFile: true });
    const b = makeStatement({ id: "b" });
    expect(documentsSummary([a, b])).toEqual({ total: 2, withFile: 1, missing: [b] });
  });

  it("is empty without statements", () => {
    expect(documentsSummary([])).toEqual({ total: 0, withFile: 0, missing: [] });
  });
});
