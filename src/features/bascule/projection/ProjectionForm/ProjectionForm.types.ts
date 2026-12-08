import type { PaymentLag, Source } from "../../../../domain/model.types";
import type { ProjectionValues } from "../projection.types";

export interface ProjectionFormProps {
  sources: Source[];
  defaultDate: string;
  lags: Record<string, PaymentLag>;
  onSubmit: (values: ProjectionValues) => void;
  onCancel: () => void;
}
