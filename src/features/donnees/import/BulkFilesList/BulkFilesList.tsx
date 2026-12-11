import { X } from "lucide-react";
import { Card } from "../../../../components/Card";
import { Pill } from "../../../../components/Pill";
import { formatDay } from "../../../../domain/format/format";
import { readerInfo } from "../../../../domain/statements/readers";
import type { BulkFilesListProps } from "./BulkFilesList.types";
import styles from "./BulkFilesList.module.css";

export function BulkFilesList({ files, failedFiles, onRemove, disabled = false }: BulkFilesListProps) {
  const title = files.length > 1 ? `${files.length} relevés prêts à importer` : "1 relevé prêt à importer";
  return (
    <div className={styles.wrap} data-testid="bulk-files-list">
      <Card title={title}>
        <ul className={styles.list}>
          {files.map(({ file, result }) => {
            const info = readerInfo(result.readerId);
            return (
              <li key={file.sha256} className={styles.item}>
                <div className={styles.info}>
                  <div className={styles.nameRow}>
                    <span className={styles.name}>{file.name}</span>
                    {!info.verified && <Pill tone="warn">Format à confirmer</Pill>}
                  </div>
                  <span className={styles.meta}>
                    {info.label} · {formatDay(result.periodStart)} au {formatDay(result.periodEnd)} · {result.rows.length} opérations
                  </span>
                  {result.warnings.length > 0 && (
                    <ul className={styles.warnings}>
                      {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
                    </ul>
                  )}
                </div>
                {files.length > 1 && (
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Retirer ${file.name}`}
                    disabled={disabled}
                    onClick={() => onRemove(file.sha256)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      {failedFiles.length > 0 && (
        <div role="alert" className={styles.failed} data-testid="bulk-failed-files">
          <p className={styles.failedTitle}>
            {failedFiles.length === 1 ? "1 fichier ignoré" : `${failedFiles.length} fichiers ignorés`}
          </p>
          <ul className={styles.failedList}>
            {failedFiles.map((item) => (
              <li key={`${item.fileName}-${item.message}`}>{item.fileName} : {item.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
