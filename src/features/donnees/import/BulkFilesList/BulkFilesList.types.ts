import type { FailedFile, ReadyFile } from "../flow/importFlow.types";

export interface BulkFilesListProps {
  files: ReadyFile[];
  failedFiles: FailedFile[];
  onRemove: (sha256: string) => void;
  disabled?: boolean;
}
