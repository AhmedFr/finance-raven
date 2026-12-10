import type { DebtLine, NetWorth, NetWorthInput } from "./networth.types";
import { accountLines, sumAccountLines } from "./accountLines";
import { assetLines, assetsTotal } from "./assetLines";
import { debtRemainingAt } from "./debts";
import { fromCents, toCents } from "../caisses/cents";

export function netWorth(input: NetWorthInput): NetWorth {
  const { asOf, taxesDue } = input;
  const accounts = accountLines(input);
  const { total: accountsTotal, missing } = sumAccountLines(accounts);
  const assets = assetLines(input.assets, asOf);
  const assetsSum = assetsTotal(assets);
  const debts: DebtLine[] = input.debts
    .map((d) => ({ debtId: d.id, creditor: d.creditor, remaining: debtRemainingAt(d, asOf) }))
    .filter((d) => d.remaining > 0);
  const debtsTotal = fromCents(debts.reduce((sum, d) => sum + toCents(d.remaining), 0));
  const total = fromCents(toCents(accountsTotal) + toCents(assetsSum) - toCents(debtsTotal) - toCents(taxesDue.total));
  return { asOf, accounts, accountsTotal, assets, assetsTotal: assetsSum, debts, debtsTotal, taxesDue, total, missingAccounts: missing };
}
