export interface StatRow {
  label: string;
  value: string;
  testId?: string;
}

export interface StatRowsProps {
  rows: StatRow[];
}
