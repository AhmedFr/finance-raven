import { describe, expect, it } from "vitest";
import { account } from "../../../../data/statements/testing/statementsFixtures";
import type { ParsedRow } from "../../../../domain/statements/statements.types";
import type { GroupChoice, ImportGroup, LoadedFile } from "./importFlow.types";
import { accountForChoice, buildPlans } from "./importPlans";

const row = (date: string, amount: number, currency: "EUR" | "USD", rawLabel: string): ParsedRow => ({ date, amount, currency, rawLabel, counterparty: null, balanceAfter: null });
const file: LoadedFile = { name: "f.csv", bytes: new Uint8Array([1]), sha256: "a".repeat(64), mime: "text/csv" };
const groups: ImportGroup[] = [
  { currency: "EUR", rows: [row("2026-11-12", -1500, "EUR", "Virement")], endBalance: null },
  { currency: "USD", rows: [row("2026-11-12", 1700, "USD", "Virement")], endBalance: { date: "2026-11-30", amount: 1700 } },
];
let n = 0;
const base = {
  groups, bank: "Wise", readerId: "wise" as const, existing: [], file, importedAt: "2026-12-10T10:00:00.000Z",
  rates: (c: string) => (c === "USD" ? 0.88 : 1), newId: () => `id-${++n}`,
};
const choices: GroupChoice[] = [
  { mode: "existing", accountId: "a1", newId: "n1", label: "x", scope: "perso" },
  { mode: "new", accountId: "", newId: "n2", label: "  ", scope: "pro" },
];

describe("importPlans", () => {
  it("builds the account of a new choice with a default label", () => {
    expect(accountForChoice(choices[1], groups[1], "Wise", [])).toEqual({
      account: { id: "n2", bank: "Wise", label: "Wise USD", currency: "USD", scope: "pro", kind: "courant", openingBalance: null }, isNew: true,
    });
    expect(accountForChoice({ ...choices[0], accountId: "zz" }, groups[0], "Wise", [account()])).toBeNull();
  });

  it("plans the groups in order, each seeing the previous new transactions", () => {
    const planned = buildPlans({ ...base, choices, accounts: [account()] });
    expect(planned.map((p) => [p.account.id, p.isNew])).toEqual([["a1", false], ["n2", true]]);
    expect(planned[0].plan.newTransactions).toHaveLength(1);
    expect(planned[1].plan.newTransactions).toHaveLength(1);
    expect(planned[1].plan.transferCount).toBe(1);
  });

  it("skips groups whose chosen account is unknown", () => {
    const planned = buildPlans({ ...base, choices: [{ ...choices[0], accountId: "zz" }, choices[1]], accounts: [account()] });
    expect(planned.map((p) => p.account.id)).toEqual(["n2"]);
  });
});
