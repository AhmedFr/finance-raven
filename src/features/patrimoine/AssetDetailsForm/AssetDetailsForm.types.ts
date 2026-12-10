import type { Asset, AssetPatch } from "../../../domain/assets";

export interface AssetDetailsFormProps {
  asset: Asset;
  onSave: (patch: AssetPatch) => void;
}
