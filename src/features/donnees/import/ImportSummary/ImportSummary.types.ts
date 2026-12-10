import type { ImportTotals } from "../flow/importFlow.types";

export interface ImportSummaryProps {
  totals: ImportTotals;
  onRestart: () => void;
}
