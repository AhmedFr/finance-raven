import { Drawer } from "../../../components/Drawer";
import { useStatementsData } from "../../../data/statements";
import { useAppStore } from "../../../store/appStore";
import type { EnvelopeInput } from "../../../store/appStore.types";
import { EnvelopeForm } from "../EnvelopeForm";
import type { EnvelopeSheetProps } from "./EnvelopeSheet.types";

export function EnvelopeSheet({ open, envelope, onClose }: EnvelopeSheetProps) {
  const envelopes = useAppStore((s) => s.caisses.envelopes);
  const addEnvelope = useAppStore((s) => s.addEnvelope);
  const updateEnvelope = useAppStore((s) => s.updateEnvelope);
  const { accounts } = useStatementsData();
  const reserveTaken = envelopes.some((e) => e.kind === "reserve_fiscale" && e.id !== envelope?.id);
  const submit = (input: EnvelopeInput) => {
    if (envelope) updateEnvelope(envelope.id, input);
    else addEnvelope(input);
    onClose();
  };
  return (
    <Drawer open={open} title={envelope ? "Modifier la caisse" : "Ajouter une caisse"} onClose={onClose}>
      <EnvelopeForm initial={envelope} accounts={accounts} reserveTaken={reserveTaken} onSubmit={submit} onCancel={onClose} />
    </Drawer>
  );
}
