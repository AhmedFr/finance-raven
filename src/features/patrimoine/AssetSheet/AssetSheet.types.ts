export type AssetSheetTarget = "new" | string | null;

export interface AssetSheetProps {
  target: AssetSheetTarget;
  today: string;
  onClose: () => void;
  onNotify: (message: string) => void;
}
