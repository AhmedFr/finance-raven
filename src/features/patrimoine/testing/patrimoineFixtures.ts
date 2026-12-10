import type { Asset } from "../../../domain/assets";
import type { CurvePoint, NetWorth } from "../../../domain/networth";

export const CURVE_FIXTURE: CurvePoint[] = [
  { month: "2026-10", date: "2026-10-31", accounts: 4000, assets: 8000, debts: 1000, total: 11000, missingAccounts: 0 },
  { month: "2026-11", date: "2026-11-30", accounts: 4500, assets: 8000, debts: 900, total: 11600, missingAccounts: 0 },
  { month: "2026-12", date: "2026-12-15", accounts: 5200, assets: 7500, debts: 800, total: 11900, missingAccounts: 0 },
];

export const ASSET_FIXTURE: Asset = {
  id: "a1",
  label: "Voiture test",
  kind: "vehicule",
  valueHistory: [
    { id: "v1", date: "2026-12-01", amount: 8000 },
    { id: "v2", date: "2026-12-10", amount: 7500 },
  ],
};

export const NET_WORTH_FIXTURE: NetWorth = {
  asOf: "2026-12-15",
  accounts: [
    { accountId: "c1", bank: "Banque Test", label: "Compte pro", scope: "pro", kind: "courant", currency: "EUR", amount: 5000, date: "2026-12-10", eur: 5000, status: "ok" },
    { accountId: "c2", bank: "Banque Test", label: "Compte USD", scope: "perso", kind: "courant", currency: "USD", amount: 250, date: "2026-12-05", eur: 225, status: "ok" },
    { accountId: "c3", bank: "Banque Test", label: "Livret", scope: "perso", kind: "epargne", currency: "EUR", amount: null, date: null, eur: null, status: "missing_balance" },
    { accountId: "c4", bank: "Banque Test", label: "Compte GBP", scope: "perso", kind: "courant", currency: "GBP", amount: 100, date: "2026-12-05", eur: null, status: "missing_rate" },
  ],
  accountsTotal: 5225,
  assets: [{ assetId: "a1", label: "Voiture test", kind: "vehicule", amount: 7500, date: "2026-12-10" }],
  assetsTotal: 7500,
  debts: [{ debtId: "d1", creditor: "Banque Test", remaining: 800 }],
  debtsTotal: 800,
  taxesDue: { urssaf: 300, ir: 100, cfe: 50, total: 450 },
  total: 11475,
  missingAccounts: 2,
};
