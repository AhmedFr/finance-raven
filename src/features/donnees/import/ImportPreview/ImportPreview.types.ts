import type { Currency } from "../../../../domain/model.types";
import type { ImportPlan } from "../../../../domain/statements/statements.types";

export interface ImportPreviewProps {
  plan: ImportPlan;
  currency: Currency;
}
