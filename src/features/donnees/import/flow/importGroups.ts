import type { Currency } from "../../../../domain/model.types";
import type { Account, ReadSuccess } from "../../../../domain/statements/statements.types";
import { newId } from "../../../../lib/newId";
import type { GroupChoice, ImportGroup } from "./importFlow.types";

export function groupByCurrency(result: ReadSuccess): ImportGroup[] {
  const order: Currency[] = [];
  for (const row of result.rows) if (!order.includes(row.currency)) order.push(row.currency);
  return order.map((currency) => ({
    currency,
    rows: result.rows.filter((r) => r.currency === currency),
    endBalance: result.endBalances[currency] ?? null,
  }));
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const defaultAccountLabel = (bank: string, currency: Currency) => `${bank} ${currency}`;

export function defaultChoice(group: ImportGroup, bank: string, accounts: Account[]): GroupChoice {
  const match = accounts.find((a) => a.currency === group.currency && same(a.bank, bank));
  return {
    mode: match ? "existing" : "new",
    accountId: match?.id ?? "",
    newId: newId(),
    label: defaultAccountLabel(bank, group.currency),
    scope: "perso",
  };
}
