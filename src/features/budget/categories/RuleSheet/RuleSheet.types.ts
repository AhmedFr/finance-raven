export type RuleSheetState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; id: string };

export interface RuleSheetProps {
  state: RuleSheetState;
  onClose: () => void;
}
