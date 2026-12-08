import type { SimulationInput, StatusResult } from "../../../../domain/statuses/statuses.types";

export interface SimulatorResultsProps {
  years: number[];
  year: number;
  onYearChange: (year: number) => void;
  input: SimulationInput | null;
  results: StatusResult[] | null;
}
