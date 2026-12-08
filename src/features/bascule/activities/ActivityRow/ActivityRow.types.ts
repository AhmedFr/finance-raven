import type { Activity } from "../../../../domain/model.types";

export interface ActivityRowProps {
  activity: Activity;
  sourceNames: string[];
  capText: string;
  hint: string | null;
  confirmingDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCancelDelete: () => void;
}
