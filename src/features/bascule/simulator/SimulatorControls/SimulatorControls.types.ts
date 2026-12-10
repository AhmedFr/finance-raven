import type { ScenarioPatch } from "../../../../store/appStore.types";
import type { SimulationInput } from "../../../../domain/statuses/statuses.types";

export interface SimulatorControlsProps {
  years: number[];
  year: number;
  values: SimulationInput;
  revenueHint: string;
  chargesHint: string;
  onYearChange: (year: number) => void;
  onChange: (patch: ScenarioPatch) => void;
  onReset: () => void;
}
