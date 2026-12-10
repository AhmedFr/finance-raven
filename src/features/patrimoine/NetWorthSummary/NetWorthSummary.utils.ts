import type { NetWorth } from "../../../domain/networth";
import type { BreakdownRow } from "./NetWorthSummary.types";

export const breakdownRows = (n: NetWorth): BreakdownRow[] => [
  { key: "accounts", label: "Comptes", value: n.accountsTotal },
  { key: "assets", label: "Biens", value: n.assetsTotal },
  { key: "debts", label: "Dettes", value: -n.debtsTotal },
  { key: "taxes", label: "Impôts dus", value: -n.taxesDue.total },
];

export const missingNote = (count: number): string => `${count} ${count > 1 ? "comptes sans solde" : "compte sans solde"}`;

export const signedEur = (formatted: string, value: number): string => (value > 0 ? `+ ${formatted}` : formatted);
