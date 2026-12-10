import type { EnvelopeView } from "../../../domain/caisses";

export interface EnvelopeRowProps {
  view: EnvelopeView;
  first: boolean;
  last: boolean;
  onMove: (id: string, direction: -1 | 1) => void;
}
