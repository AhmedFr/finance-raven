import type { Currency, PaymentLag, ProjectionSegment } from "../../../../domain/model.types";

export interface ProjectionRow {
  sourceId: string;
  sourceName: string;
  lag: PaymentLag;
  segments: ProjectionSegment[];
}

export interface ReceiptRow {
  key: string;
  month: string;
  sourceName: string;
  amount: number;
  currency: Currency;
  eur: number;
}

export interface ProjectionListProps {
  rows: ProjectionRow[];
  receipts: ReceiptRow[];
  onRemoveSegment: (sourceId: string, segmentId: string) => void;
}
