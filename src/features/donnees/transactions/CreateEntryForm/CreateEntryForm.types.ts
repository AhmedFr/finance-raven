import type { Source } from "../../../../domain/model.types";
import type { EntryDraft } from "../../../../domain/reconciliation/reconciliation.types";

export interface CreateEntryFormProps {
  draft: EntryDraft;
  sources: Source[];
  busy?: boolean;
  onSubmit: (sourceId: string, label: string) => void;
}
