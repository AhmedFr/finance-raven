import type { AvailableMoney } from "../../../domain/dashboard";

export interface AvailableTileProps {
  available: AvailableMoney;
  loaded: boolean;
  error?: boolean;
  unavailable?: boolean;
  hasAccounts?: boolean;
  onRetry?: () => void;
}
