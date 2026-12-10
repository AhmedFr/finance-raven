export type CategorySheetState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; id: string };

export interface CategorySheetProps {
  state: CategorySheetState;
  onClose: () => void;
}
