export type AccountSheetState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; id: string };

export interface AccountSheetProps {
  state: AccountSheetState;
  onClose: () => void;
}
