import type { NetWorth } from "../../../domain/networth";

export interface NetWorthSummaryProps {
  netWorth: NetWorth;
}

export interface BreakdownRow {
  key: string;
  label: string;
  value: number;
}
