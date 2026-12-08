import type { BasculeData, PaymentLag, ProjectionSegment, SourceProjection } from "../domain/model.types";

type SegmentPatch = Partial<Omit<ProjectionSegment, "id">>;

function replaceProjection(b: BasculeData, sourceId: string, fn: (p: SourceProjection) => SourceProjection): BasculeData {
  return { ...b, projections: b.projections.map((p) => (p.sourceId === sourceId ? fn(p) : p)) };
}

export function withSegmentAdded(b: BasculeData, sourceId: string, segment: ProjectionSegment): BasculeData {
  if (!b.projections.some((p) => p.sourceId === sourceId)) {
    return { ...b, projections: [...b.projections, { sourceId, lagMonths: 0, segments: [segment] }] };
  }
  return replaceProjection(b, sourceId, (p) => ({ ...p, segments: [...p.segments, segment] }));
}

export function withSegmentUpdated(b: BasculeData, sourceId: string, segmentId: string, patch: SegmentPatch): BasculeData {
  return replaceProjection(b, sourceId, (p) => ({
    ...p,
    segments: p.segments.map((x) => (x.id === segmentId ? { ...x, ...patch } : x)),
  }));
}

export function withSegmentRemoved(b: BasculeData, sourceId: string, segmentId: string): BasculeData {
  const next = replaceProjection(b, sourceId, (p) => ({ ...p, segments: p.segments.filter((x) => x.id !== segmentId) }));
  return { ...next, projections: next.projections.filter((p) => p.sourceId !== sourceId || p.segments.length > 0) };
}

export function withLag(b: BasculeData, sourceId: string, lag: PaymentLag): BasculeData {
  if (!b.projections.some((p) => p.sourceId === sourceId)) {
    return { ...b, projections: [...b.projections, { sourceId, lagMonths: lag, segments: [] }] };
  }
  return replaceProjection(b, sourceId, (p) => ({ ...p, lagMonths: lag }));
}

export function withoutSource(b: BasculeData, sourceId: string): BasculeData {
  return {
    ...b,
    projections: b.projections.filter((p) => p.sourceId !== sourceId),
    activities: b.activities.map((a) =>
      a.sourceIds.includes(sourceId) ? { ...a, sourceIds: a.sourceIds.filter((id) => id !== sourceId) } : a,
    ),
  };
}
