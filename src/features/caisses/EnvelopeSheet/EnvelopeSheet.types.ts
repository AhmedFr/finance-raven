import type { Envelope } from "../../../domain/caisses";

export interface EnvelopeSheetProps {
  open: boolean;
  envelope: Envelope | null;
  onClose: () => void;
}
