import type { PaymentLag, Source, SourceProjection } from "../../../domain/model.types";
import type { ProjectedReceipt } from "../../../domain/projection/projection.types";
import type { ProjectionRow, ReceiptRow } from "./ProjectionList/ProjectionList.types";
import { formatMonth } from "../../../domain/format/format";

export const NEXT_RECEIPTS_LIMIT = 6;

export function buildProjectionRows(projections: SourceProjection[], sources: Source[]): ProjectionRow[] {
  return projections.flatMap((p) => {
    const source = sources.find((s) => s.id === p.sourceId);
    return source ? [{ sourceId: p.sourceId, sourceName: source.name, lag: p.lagMonths, segments: p.segments }] : [];
  });
}

export function buildReceiptRows(receipts: ProjectedReceipt[], sources: Source[], limit = NEXT_RECEIPTS_LIMIT): ReceiptRow[] {
  return receipts.slice(0, limit).map((r) => ({
    key: `${r.sourceId}-${r.receiptMonthIndex}-${r.currency}`,
    month: formatMonth(r.receiptMonthIndex),
    sourceName: sources.find((s) => s.id === r.sourceId)?.name ?? r.sourceId,
    amount: r.amount,
    currency: r.currency,
    eur: r.eur,
  }));
}

export function lagsBySource(projections: SourceProjection[]): Record<string, PaymentLag> {
  return Object.fromEntries(projections.map((p) => [p.sourceId, p.lagMonths]));
}
