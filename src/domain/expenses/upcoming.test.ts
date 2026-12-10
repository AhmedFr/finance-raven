import { describe, expect, it } from "vitest";
import { makePrice, makeSub } from "./expenses.fixtures";
import { upcomingChanges } from "./upcoming";

const TODAY = "2026-06-10";

describe("upcomingChanges", () => {
  it("returns a price change with previous and next", () => {
    const sub = makeSub({
      prices: [makePrice({ id: "a", from: "2026-01-01", amount: 10 }), makePrice({ id: "b", from: "2026-07-01", amount: 20 })],
    });
    const [change] = upcomingChanges([sub], TODAY);
    expect(change).toMatchObject({ kind: "price", date: "2026-07-01", effectiveDate: "2026-07-01", subscriptionId: "s1" });
    expect(change.previous?.id).toBe("a");
    expect(change.kind === "price" && change.next.id).toBe("b");
  });

  it("ignores prices on or before today", () => {
    const sub = makeSub({
      prices: [makePrice({ id: "a", from: "2026-01-01" }), makePrice({ id: "b", from: TODAY, amount: 20 })],
    });
    expect(upcomingChanges([sub], TODAY)).toEqual([]);
  });

  it("gives null previous for a future first price", () => {
    const sub = makeSub({ prices: [makePrice({ from: "2026-08-01" })] });
    expect(upcomingChanges([sub], TODAY)[0].previous).toBeNull();
  });

  it("returns a cancellation with the day after as effective date", () => {
    const sub = makeSub({ endDate: "2026-06-30" });
    const [change] = upcomingChanges([sub], TODAY);
    expect(change).toMatchObject({ kind: "cancel", date: "2026-06-30", effectiveDate: "2026-07-01" });
    expect(change.previous?.id).toBe("p1");
  });

  it("includes a cancellation ending today but not yesterday", () => {
    expect(upcomingChanges([makeSub({ endDate: TODAY })], TODAY)).toHaveLength(1);
    expect(upcomingChanges([makeSub({ endDate: "2026-06-09" })], TODAY)).toEqual([]);
  });

  it("excludes price changes after the end date", () => {
    const sub = makeSub({
      prices: [makePrice({ id: "a" }), makePrice({ id: "b", from: "2026-09-01", amount: 30 })],
      endDate: "2026-08-31",
    });
    const kinds = upcomingChanges([sub], TODAY).map((c) => c.kind);
    expect(kinds).toEqual(["cancel"]);
  });

  it("sorts by date then label", () => {
    const later = makeSub({ id: "x", label: "Zeta", prices: [makePrice({ from: "2026-08-01" })] });
    const sameB = makeSub({ id: "y", label: "Beta", prices: [makePrice({ from: "2026-07-01" })] });
    const sameA = makeSub({ id: "z", label: "Alpha", prices: [makePrice({ from: "2026-07-01" })] });
    const cancel = makeSub({ id: "w", label: "Omega", endDate: "2026-06-20" });
    expect(upcomingChanges([later, sameB, sameA, cancel], TODAY).map((c) => c.label)).toEqual([
      "Omega", "Alpha", "Beta", "Zeta",
    ]);
  });
});
