import { describe, expect, it } from "vitest";
import { reserveStatus } from "./reserveStatus";

describe("reserveStatus", () => {
  it("is ok when the balance covers the due amount", () => {
    expect(reserveStatus(500, 400, "r")).toEqual({ envelopeId: "r", balance: 500, due: 400, shortfall: 0, level: "ok" });
  });
  it("is ok within one euro of shortfall", () => {
    expect(reserveStatus(99, 100, "r")).toMatchObject({ shortfall: 1, level: "ok" });
  });
  it("is low above one euro of shortfall", () => {
    expect(reserveStatus(98.99, 100, "r")).toMatchObject({ shortfall: 1.01, level: "low" });
    expect(reserveStatus(0, 1500, "r")).toMatchObject({ shortfall: 1500, level: "low" });
  });
});
