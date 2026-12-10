import type { Deadline } from "../../domain/dashboard";
import type { NetWorth } from "../../domain/networth";

export const deadline = (over: Partial<Deadline> = {}): Deadline => ({
  id: "d1", kind: "urssaf", date: "2026-12-31", title: "URSSAF 4e trimestre", detail: "", amount: 1250.5, overdue: false, ...over,
});

export const netWorthFixture = (over: Partial<NetWorth> = {}): NetWorth => ({
  asOf: "2026-12-10", accounts: [], accountsTotal: 12000, assets: [], assetsTotal: 5000, debts: [], debtsTotal: 2000,
  taxesDue: { urssaf: 800, ir: 0, cfe: 200, total: 1000 }, total: 14000, missingAccounts: 0, ...over,
});
