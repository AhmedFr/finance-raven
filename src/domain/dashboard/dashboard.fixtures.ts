import { ecbLookup } from "../fx/rateLookup";
import type { NetWorthInput } from "../networth/networth.types";

export const criterionInput: NetWorthInput = {
  asOf: "2026-12-15",
  accounts: [
    { id: "eur", bank: "Banque Test", label: "Compte pro", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null },
    { id: "usd", bank: "Banque Test", label: "Compte dollars", currency: "USD", scope: "pro", kind: "courant", openingBalance: null },
  ],
  balances: [
    { id: "b0", accountId: "eur", statementId: null, date: "2026-10-31", amount: 9999, source: "releve" },
    { id: "b1", accountId: "eur", statementId: null, date: "2026-11-30", amount: 4000, source: "releve" },
    { id: "b2", accountId: "usd", statementId: null, date: "2026-12-01", amount: 2000, source: "releve" },
  ],
  transactions: [
    {
      id: "t1", accountId: "eur", statementId: null, date: "2026-12-04", amount: -250.5, currency: "EUR", rawLabel: "Achat",
      counterparty: null, fingerprint: "f1", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null,
    },
    {
      id: "t2", accountId: "usd", statementId: null, date: "2026-12-08", amount: 500, currency: "USD", rawLabel: "Paiement client",
      counterparty: null, fingerprint: "f2", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null,
    },
  ],
  lookup: ecbLookup([{ date: "2026-12-08", currency: "USD", perEur: 1.25 }]),
  assets: [],
  debts: [
    {
      id: "d1", creditor: "Banque Test", amount: 5000, startDate: "2026-03-01",
      repayments: [
        { date: "2026-06-01", amount: 200 },
        { date: "2026-09-01", amount: 300 },
        { date: "2027-01-01", amount: 100 },
      ],
    },
  ],
  taxesDue: { urssaf: 600.25, ir: 150, cfe: 0, total: 750.25 },
};
