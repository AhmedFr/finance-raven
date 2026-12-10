export type DebtSheetState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; id: string };

export interface DebtSheetProps {
  state: DebtSheetState;
  today: string;
  onClose: () => void;
}
