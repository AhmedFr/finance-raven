import { describe, expect, it } from "vitest";
import type { Account } from "../../../../domain/statements/statements.types";
import { draftToAccount, initialDraft } from "./accountDraft";

const account: Account = {
  id: "a1", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant",
  openingBalance: { date: "2026-11-01", amount: 500 },
};

describe("accountDraft", () => {
  it("round trips an existing account", () => {
    expect(draftToAccount(initialDraft(account), "a1")).toEqual(account);
  });
  it("accepts a comma decimal and no opening balance", () => {
    const draft = { ...initialDraft(null), bank: "LCL", label: "Perso" };
    expect(draftToAccount(draft, "x")).toMatchObject({ openingBalance: null, bank: "LCL" });
    expect(draftToAccount({ ...draft, openingAmount: "12,5", openingDate: "2026-11-01" }, "x")).toMatchObject({ openingBalance: { amount: 12.5, date: "2026-11-01" } });
  });
  it("rejects missing bank, label and half opening balances", () => {
    expect(draftToAccount(initialDraft(null))).toEqual({ error: "Indique la banque." });
    expect(draftToAccount({ ...initialDraft(null), bank: "A" })).toEqual({ error: "Donne un nom au compte." });
    expect(draftToAccount({ ...initialDraft(null), bank: "A", label: "B", openingAmount: "3" })).toMatchObject({ error: expect.stringContaining("solde") });
  });
});
