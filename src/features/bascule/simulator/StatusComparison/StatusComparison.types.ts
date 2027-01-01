import type { ComparisonRow } from "../../../../domain/statuses/comparison";

export interface StatusComparisonProps {
  rows: ComparisonRow[];
  year: number;
}
