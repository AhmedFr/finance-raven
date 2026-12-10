import type { PendingRow } from "../model";

export interface PendingListProps {
  rows: PendingRow[];
  onDistribute: (row: PendingRow) => void;
  onDismiss: (row: PendingRow) => void;
}
