import type { AnnualCharge } from "../../../../domain/model.types";

export interface ChargeRowProps {
  charge: AnnualCharge;
  position: number;
  onChange: (patch: Partial<Omit<AnnualCharge, "id">>) => void;
  onRemove: () => void;
}
