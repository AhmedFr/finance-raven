import type { Asset } from "../../../domain/assets";
import type { CurvePoint, NetWorth } from "../../../domain/networth";

export interface PatrimoineModel {
  loaded: boolean;
  error: boolean;
  unavailable: boolean;
  retry: () => void;
  today: string;
  netWorth: NetWorth;
  curve: CurvePoint[];
  assets: Asset[];
}
