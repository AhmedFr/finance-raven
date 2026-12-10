import type { Asset } from "../../../domain/assets";

export interface AssetCardProps {
  asset: Asset;
  onOpen: (assetId: string) => void;
}
