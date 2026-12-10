import { describe, expect, it } from "vitest";
import { makePurchase, makeSub } from "./expenses.fixtures";
import { filterByScope, filterExpenses } from "./scope";

const data = {
  purchases: [makePurchase({ id: "a" }), makePurchase({ id: "b", scope: "perso" })],
  subscriptions: [makeSub({ id: "s1" }), makeSub({ id: "s2", scope: "perso" })],
};

describe("scope filters", () => {
  it("keeps everything for tout", () => {
    expect(filterByScope(data.purchases, "tout")).toHaveLength(2);
    expect(filterExpenses(data, "tout")).toEqual(data);
  });

  it("filters pro and perso", () => {
    expect(filterByScope(data.purchases, "pro").map((p) => p.id)).toEqual(["a"]);
    expect(filterExpenses(data, "perso").subscriptions.map((s) => s.id)).toEqual(["s2"]);
    expect(filterExpenses(data, "perso").purchases.map((p) => p.id)).toEqual(["b"]);
  });
});
