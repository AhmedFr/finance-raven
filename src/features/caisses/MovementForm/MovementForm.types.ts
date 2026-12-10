import type { AllocationInput } from "../../../store/appStore.types";

export type MovementType = "manual" | "opening";

export interface MovementDraft {
  amount: string;
  date: string;
  type: MovementType;
}

export type MovementResult = { ok: true; input: Pick<AllocationInput, "amount" | "date" | "origin"> } | { ok: false; error: string };

export interface MovementFormProps {
  today: string;
  onAdd: (input: Pick<AllocationInput, "amount" | "date" | "origin">) => void;
}
