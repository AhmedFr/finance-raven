import { Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../../components/Button";
import { proposalKey } from "../../../domain/caisses";
import { useAppStore } from "../../../store/appStore";
import { EnvelopeRow } from "../EnvelopeRow";
import { EnvelopeSheet } from "../EnvelopeSheet";
import { useCaissesModel } from "../model";
import { PendingList } from "../PendingList";
import { useProposalStore } from "../proposal";
import { ReserveCard } from "../ReserveCard";
import { UnallocatedCard } from "../UnallocatedCard";
import styles from "./CaissesOverview.module.css";

export function CaissesOverview() {
  const m = useCaissesModel();
  const moveEnvelope = useAppStore((s) => s.moveEnvelope);
  const dismissProposal = useAppStore((s) => s.dismissProposal);
  const openProposal = useProposalStore((s) => s.open);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <UnallocatedCard money={m.money} />
      {m.reserve && <ReserveCard status={m.reserve} label={m.reserveLabel} />}
      <PendingList rows={m.pending} onDistribute={(row) => openProposal(row.request)} onDismiss={(row) => dismissProposal(proposalKey(row.request))} />
      <section className={styles.list} aria-label="Tes caisses">
        {m.views.map((view, i) => (
          <EnvelopeRow key={view.envelope.id} view={view} first={i === 0} last={i === m.views.length - 1} onMove={moveEnvelope} />
        ))}
      </section>
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" />Ajouter une caisse</Button>
        <Link to="/caisses/regle" className={styles.link}><SlidersHorizontal size={18} aria-hidden="true" />Règle de répartition</Link>
      </div>
      <EnvelopeSheet open={adding} envelope={null} onClose={() => setAdding(false)} />
    </>
  );
}
