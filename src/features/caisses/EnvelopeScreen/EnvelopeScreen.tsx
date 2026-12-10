import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Card } from "../../../components/Card";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { useAppStore } from "../../../store/appStore";
import { AllocationList } from "../AllocationList";
import { EnvelopeActions } from "../EnvelopeActions";
import { EnvelopeSheet } from "../EnvelopeSheet";
import { EnvelopeSummary } from "../EnvelopeSummary";
import { MovementForm } from "../MovementForm";
import { useEnvelopeModel } from "./useEnvelopeModel";
import styles from "./EnvelopeScreen.module.css";

export function EnvelopeScreen() {
  const { envelopeId } = useParams();
  const { view, allocations, today } = useEnvelopeModel(envelopeId);
  const addAllocations = useAppStore((s) => s.addAllocations);
  const removeAllocation = useAppStore((s) => s.removeAllocation);
  const removeEnvelope = useAppStore((s) => s.removeEnvelope);
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  if (!view) {
    return (
      <>
        <ScreenHeader title="Caisse" />
        <p>Cette caisse n'existe plus.</p>
        <Link to="/caisses" className={styles.back}>Retour aux caisses</Link>
      </>
    );
  }
  const { envelope } = view;
  const remove = () => {
    removeEnvelope(envelope.id);
    navigate("/caisses");
  };
  return (
    <>
      <ScreenHeader eyebrow="Caisse" title={envelope.label} />
      <EnvelopeSummary view={view} />
      <EnvelopeActions onEdit={() => setEditing(true)} onDelete={remove} />
      <Card title="Ajouter un mouvement">
        <MovementForm
          today={today}
          onAdd={(input) => addAllocations([{ ...input, envelopeId: envelope.id, transactionId: null, entryId: null, taxPaymentRef: null }])}
        />
      </Card>
      <Card title="Mouvements" tone="white">
        <AllocationList allocations={allocations} onRemove={removeAllocation} />
      </Card>
      <EnvelopeSheet open={editing} envelope={envelope} onClose={() => setEditing(false)} />
    </>
  );
}
