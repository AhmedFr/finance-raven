import type { Envelope, EnvelopeKind } from "../../../domain/caisses";
import type { Account } from "../../../domain/statements/statements.types";
import type { EnvelopeInput } from "../../../store/appStore.types";

export interface EnvelopeDraft {
  label: string;
  kind: EnvelopeKind;
  goal: string;
  targetDate: string;
  accountId: string;
}

export type DraftResult = { ok: true; input: EnvelopeInput } | { ok: false; error: string };

export interface EnvelopeFormProps {
  initial: Envelope | null;
  accounts: Account[];
  reserveTaken: boolean;
  onSubmit: (input: EnvelopeInput) => void;
  onCancel: () => void;
}
