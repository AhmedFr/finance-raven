import type { BestSplit, StatusResult } from "../../../../domain/statuses/statuses.types";

export interface BestSplitPanelProps {
  best: BestSplit | undefined;
  current: StatusResult;
  onUse: (shares: { salaryShare: number; dividendShare: number }) => void;
}
