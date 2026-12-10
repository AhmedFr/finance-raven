import { describe, expect, it } from "vitest";
import { netWorthCriterion } from "./netWorthCriterion";
import { criterionInput } from "./dashboard.fixtures";
import { netWorth } from "../networth/netWorth";

describe("netWorthCriterion", () => {
  it("matches the hand computed net worth on the fixture", () => {
    const result = netWorthCriterion(criterionInput);
    expect(result.statementBalances).toBe(5749.5);
    expect(result.debts).toBe(4500);
    expect(result.taxesDue).toBe(750.25);
    expect(result.expected).toBe(499.25);
    expect(result.dashboard).toBe(499.25);
    expect(result.holds).toBe(true);
  });

  it("equals the dashboard net worth total", () => {
    expect(netWorth(criterionInput).total).toBe(499.25);
  });

  it("includes assets in the expectation and still holds", () => {
    const assets = [{ id: "a", label: "Voiture", kind: "vehicule" as const, valueHistory: [{ id: "v", date: "2026-12-01", amount: 8000 }] }];
    const result = netWorthCriterion({ ...criterionInput, assets });
    expect(result.expected).toBe(8499.25);
    expect(result.holds).toBe(true);
  });

  it("handles a partly repaid debt and an asset with a value history", () => {
    const assets = [{
      id: "a", label: "Appartement", kind: "immobilier" as const,
      valueHistory: [{ id: "v1", date: "2026-01-01", amount: 100000 }, { id: "v2", date: "2026-10-01", amount: 120000.5 }, { id: "v3", date: "2027-01-01", amount: 999999 }],
    }];
    const result = netWorthCriterion({ ...criterionInput, assets });
    expect(result.debts).toBe(4500);
    expect(result.expected).toBe(120499.75);
    expect(result.dashboard).toBe(120499.75);
    expect(result.holds).toBe(true);
  });

  it("ignores snapshots after asOf and accounts without a balance", () => {
    const balances = [...criterionInput.balances, { id: "b9", accountId: "eur", statementId: null, date: "2026-12-30", amount: 77777, source: "releve" as const }];
    const accounts = [...criterionInput.accounts, { ...criterionInput.accounts[0], id: "none" }];
    const result = netWorthCriterion({ ...criterionInput, balances, accounts });
    expect(result.statementBalances).toBe(5749.5);
    expect(result.holds).toBe(true);
  });
});
