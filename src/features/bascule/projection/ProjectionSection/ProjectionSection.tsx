import { useState } from "react";
import { Plus, TrendingUp } from "lucide-react";
import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { FxNote } from "../../../../components/FxNote";
import { useAppStore } from "../../../../store/appStore";
import { ProjectionList } from "../ProjectionList";
import { ProjectionSheet } from "../ProjectionSheet";
import type { ProjectionValues } from "../projection.types";
import { buildProjectionRows, buildReceiptRows, lagsBySource } from "../projection.rows";
import type { ProjectionSectionProps } from "./ProjectionSection.types";

export function ProjectionSection({ sources, projections, receipts, today, quotes, currencies }: ProjectionSectionProps) {
  const [open, setOpen] = useState(false);
  const addProjectionSegment = useAppStore((s) => s.addProjectionSegment);
  const setProjectionLag = useAppStore((s) => s.setProjectionLag);
  const removeProjectionSegment = useAppStore((s) => s.removeProjectionSegment);

  const submit = ({ sourceId, lag, segment }: ProjectionValues) => {
    addProjectionSegment(sourceId, segment);
    setProjectionLag(sourceId, lag);
    setOpen(false);
  };

  return (
    <Card
      icon={TrendingUp}
      title="Projection des encaissements"
      action={
        <Button size="sm" variant="secondary" disabled={sources.length === 0} onClick={() => setOpen(true)}>
          <Plus size={16} aria-hidden="true" />Ajouter une projection
        </Button>
      }
    >
      <FxNote quotes={quotes} currencies={currencies} />
      <ProjectionList
        rows={buildProjectionRows(projections, sources)}
        receipts={buildReceiptRows(receipts, sources)}
        onRemoveSegment={removeProjectionSegment}
      />
      <ProjectionSheet
        open={open} sources={sources} defaultDate={today} lags={lagsBySource(projections)}
        onSubmit={submit} onClose={() => setOpen(false)}
      />
    </Card>
  );
}
