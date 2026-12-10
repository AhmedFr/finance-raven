import type { DeclarationRow } from "../../../../domain/control/control.types";

export interface DeclarationSheetProps {
  row: DeclarationRow | null;
  today: string;
  creationDate: string;
  onClose: () => void;
  onDone: (message: string) => void;
}
