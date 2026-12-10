import { describe, expect, it } from "vitest";
import { availableMoney } from "./availableMoney";

const base = { accountsTotal: 10000, envelopeBalances: { res: 800, vie: 1500.5, epargne: 200 }, reserveEnvelopeId: "res", taxesDue: 600 };

describe("availableMoney", () => {
  it("subtracts the reserve and the other envelopes when set up", () => {
    expect(availableMoney({ ...base, caissesSetUp: true })).toEqual({ accountsTotal: 10000, reserved: 800, allocated: 1700.5, available: 7499.5 });
  });

  it("reserves the taxes due when the reserve envelope is below them", () => {
    const result = availableMoney({ ...base, caissesSetUp: true, taxesDue: 1200 });
    expect(result.reserved).toBe(1200);
    expect(result.available).toBe(10000 - 1200 - 1700.5);
  });

  it("treats a missing reserve envelope as empty", () => {
    const result = availableMoney({ ...base, caissesSetUp: true, reserveEnvelopeId: null, envelopeBalances: { vie: 100 } });
    expect(result).toMatchObject({ reserved: 600, allocated: 100, available: 9300 });
  });

  it("only reserves the taxes when not set up, ignoring envelopes", () => {
    expect(availableMoney({ ...base, caissesSetUp: false })).toEqual({ accountsTotal: 10000, reserved: 600, allocated: 0, available: 9400 });
  });

  it("can be negative", () => {
    expect(availableMoney({ ...base, caissesSetUp: false, accountsTotal: 100 }).available).toBe(-500);
  });
});
