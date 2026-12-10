import type { Asset } from "../../../domain/assets";

export interface AssetEditPanelProps {
  asset: Asset;
  today: string;
  onDeleted: () => void;
  onNotify: (message: string) => void;
}
