import type { NetWorth } from "../../../domain/networth";

export interface NetWorthTileProps {
  netWorth: NetWorth;
  loaded: boolean;
  error?: boolean;
  unavailable?: boolean;
  onRetry?: () => void;
}
