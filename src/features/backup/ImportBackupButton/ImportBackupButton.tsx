import { Button } from "../../../components/Button";
import type { ImportBackupButtonProps } from "./ImportBackupButton.types";
import styles from "./ImportBackupButton.module.css";
import { useImportBackup } from "./useImportBackup";

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

export function ImportBackupButton({ label = "Importer une sauvegarde", onImported }: ImportBackupButtonProps) {
  const { inputRef, pending, pendingStatements, error, instance, onFile, confirm, cancel } = useImportBackup(onImported);

  return (
    <div className={styles.wrap}>
      <input ref={inputRef} type="file" accept="application/json,.json" className="visually-hidden" aria-label={label} tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
      <Button variant="ghost" onClick={() => inputRef.current?.click()}>{label}</Button>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {pending && (
        <div className={styles.confirm}>
          <p>{plural(pending.entries.length, "encaissement")} et {plural(pending.sources.length, "source")}{pendingStatements && pendingStatements.transactions.length > 0 ? ` et ${plural(pendingStatements.transactions.length, "transaction")}` : ""}. Remplacer les données de {instance ? "ton instance" : "cet appareil"} ?</p>
          <div className={styles.actions}>
            <Button variant="primary" onClick={confirm}>Remplacer</Button>
            <Button onClick={cancel}>Annuler</Button>
          </div>
        </div>
      )}
    </div>
  );
}
