import type { MonthTableProps } from "./MonthTable.types";

export interface TotalRowProps extends Omit<MonthTableProps, "hasSplit"> {
  showUnallocated: boolean;
}
