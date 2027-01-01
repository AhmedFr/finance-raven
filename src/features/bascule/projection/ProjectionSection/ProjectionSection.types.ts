import type { FxQuotes } from "../../../../domain/fx/quotes.types";
import type { ForeignCurrency, Source, SourceProjection } from "../../../../domain/model.types";
import type { ProjectedReceipt } from "../../../../domain/projection/projection.types";

export interface ProjectionSectionProps {
  sources: Source[];
  projections: SourceProjection[];
  receipts: ProjectedReceipt[];
  today: string;
  quotes: FxQuotes;
  currencies: ForeignCurrency[];
}
