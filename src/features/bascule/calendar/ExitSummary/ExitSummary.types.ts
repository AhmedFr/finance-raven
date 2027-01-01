import type { ExitBasis } from "../../../../domain/exit/exit.types";

export interface ExitSummaryProps {
  exitDate: string | null;
  basis: ExitBasis | null;
  horizonYear: number;
  today: string;
}
