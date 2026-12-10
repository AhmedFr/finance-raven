import { describe, expect, it } from "vitest";
import type { Account, ReadSuccess } from "../../../../domain/statements/statements.types";
import { defaultChoice, groupByCurrency } from "./importGroups";

const row = (currency: "EUR" | "USD", amount: number) => ({ date: "2026-11-02", amount, currency, rawLabel: "x", counterparty: null, balanceAfter: null });
const result: ReadSuccess = {
  ok: true, readerId: "wise", bank: "Wise", rows: [row("EUR", 1), row("USD", 2), row("EUR", 3)],
  endBalances: { USD: { date: "2026-11-30", amount: 10 } }, periodStart: "2026-11-02", periodEnd: "2026-11-02", warnings: [],
};
const account = (id: string, bank: string, currency: "EUR" | "USD"): Account => ({ id, bank, label: id, currency, scope: "pro", kind: "courant", openingBalance: null });

describe("importGroups", () => {
  it("groups rows by currency in file order with end balances", () => {
    const groups = groupByCurrency(result);
    expect(groups.map((g) => [g.currency, g.rows.length, g.endBalance?.amount ?? null])).toEqual([["EUR", 2, null], ["USD", 1, 10]]);
  });
  it("preselects an account of the same bank and currency, else a new account", () => {
    const [eur] = groupByCurrency(result);
    expect(defaultChoice(eur, "Wise", [account("w", " wise ", "EUR"), account("o", "LCL", "EUR")])).toMatchObject({ mode: "existing", accountId: "w" });
    expect(defaultChoice(eur, "Wise", [account("o", "LCL", "EUR")])).toMatchObject({ mode: "new", label: "Wise EUR", scope: "perso" });
  });
});
