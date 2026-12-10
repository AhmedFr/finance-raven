import type { DeclarationRow } from "../../../../domain/control/control.types";
import type { AppMode } from "../../../../instance/status/instanceStatus.types";

export interface DeclarationCardProps {
  row: DeclarationRow;
  creationDate: string;
  mode: AppMode;
  onEdit: () => void;
}
