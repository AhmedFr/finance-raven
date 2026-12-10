import type { Envelope } from "../../../domain/caisses";

export interface RuleStepSectionProps {
  title: string;
  envelopes: Envelope[];
  envelopeId: string;
  onEnvelope: (id: string) => void;
  valueLabel: string;
  value: string;
  onValue: (value: string) => void;
}
