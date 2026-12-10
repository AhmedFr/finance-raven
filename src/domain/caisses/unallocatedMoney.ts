import type { UnallocatedInput, UnallocatedMoney } from "./caisses.types";
import { accountBalance } from "../statements/balance";
import { toEur } from "../fx/convert";
import { fromCents, toCents } from "./cents";

export function unallocatedMoney({ accounts, balances, transactions, lookup, allocated }: UnallocatedInput): UnallocatedMoney {
  let total = 0;
  let missing = 0;
  for (const account of accounts) {
    const balance = accountBalance(account, balances, transactions);
    if (!balance) {
      missing += 1;
      continue;
    }
    const eur = account.currency === "EUR" ? balance.amount : toEur(balance.amount, account.currency, balance.date, lookup);
    if (eur === null) {
      missing += 1;
      continue;
    }
    total += toCents(eur);
  }
  const allocatedCents = toCents(allocated);
  return {
    accountsTotal: fromCents(total),
    allocated: fromCents(allocatedCents),
    unallocated: fromCents(total - allocatedCents),
    missingAccounts: missing,
  };
}
