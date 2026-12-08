import type { Activity, ActivityNature, ActivityStatus, Source } from "../../../../domain/model.types";
import type { ActivityInput } from "../../../../store/appStore.types";

export interface ActivityFormProps {
  initial: Activity | null;
  sources: Source[];
  defaultNature: ActivityNature;
  onSubmit: (input: ActivityInput) => void;
  onCancel: () => void;
}

export interface ActivityDraft {
  label: string;
  nature: ActivityNature;
  status: ActivityStatus;
  sourceIds: string[];
  mentions: string;
  insurance: string;
  notes: string;
}
