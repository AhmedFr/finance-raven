export type PurchaseSheetState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; id: string };

export interface PurchaseSheetProps {
  state: PurchaseSheetState;
  defaultDate: string;
  onClose: () => void;
}
