import { Card } from "../../../../components/Card";
import { Button } from "../../../../components/Button";
import { BulkFilesList } from "../BulkFilesList";
import { ColumnMappingForm } from "../ColumnMappingForm";
import { DropZone } from "../DropZone";
import { useImportFlow } from "../flow/useImportFlow";
import { ImportAccountPicker } from "../ImportAccountPicker";
import { ImportPreview } from "../ImportPreview";
import { ImportSummary } from "../ImportSummary";
import { ReaderBadge } from "../ReaderBadge";
import { SupportedFormats } from "../SupportedFormats";
import styles from "./ImportScreen.module.css";

export function ImportScreen() {
  const flow = useImportFlow();
  const { state } = flow;

  if (state.step === "summary") return <ImportSummary totals={state.totals} onRestart={flow.reset} />;

  if (state.step === "mapping") {
    const hasBatch = state.remainingMapping.length > 0 || state.readyFiles.length > 0;
    return (
      <section className={styles.section} aria-label="Format inconnu">
        <h2 className={styles.title}>Format inconnu</h2>
        <p className={styles.hint}>
          {hasBatch
            ? `Fichier ${state.file.name} : indique à quoi correspond chaque colonne, je l'appliquerai aux autres fichiers de cette banque.`
            : "Je ne reconnais pas ce fichier. Indique à quoi correspond chaque colonne, je m'en souviendrai pour cette banque."}
        </p>
        <ColumnMappingForm bytes={state.file.bytes} message={state.message} onSubmit={flow.submitMapping} onCancel={flow.reset} />
        {hasBatch && (
          <div className={styles.actions}>
            <Button variant="ghost" onClick={flow.skipMapping}>Ignorer ce fichier</Button>
          </div>
        )}
      </section>
    );
  }

  if (state.step === "ready") {
    const ready = state;
    const busy = ready.committing !== null;
    const isBulk = ready.files.length > 1 || ready.failedFiles.length > 0;
    const singleFile = ready.files[0];
    const confirmLabel = !busy
      ? ready.files.length > 1
        ? `Confirmer l'import (${ready.files.length} relevés)`
        : "Confirmer l'import"
      : ready.committing && ready.committing.total > 1
        ? `Import en cours (${Math.min(ready.committing.done + 1, ready.committing.total)} / ${ready.committing.total})`
        : "Import en cours";

    return (
      <section className={styles.section} aria-label="Aperçu de l'import">
        {isBulk ? (
          <BulkFilesList files={ready.files} failedFiles={ready.failedFiles} onRemove={flow.removeFile} disabled={busy} />
        ) : (
          <>
            <ReaderBadge readerId={singleFile.result.readerId} />
            {singleFile.result.warnings.length > 0 && (
              <ul className={styles.warnings}>{singleFile.result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            )}
          </>
        )}
        {flow.planned.map((target, i) => {
          const title = ready.files.length > 1
            ? `${target.bucket.bank} · ${target.bucket.currency} (${target.bucket.fileCount} ${target.bucket.fileCount > 1 ? "relevés" : "relevé"})`
            : flow.planned.length > 1
              ? `Lignes en ${target.bucket.currency}`
              : undefined;
          return (
            <Card key={target.bucket.key} title={title}>
              <ImportAccountPicker
                currency={target.bucket.currency}
                accounts={flow.accounts}
                choice={ready.choices[i]}
                onChange={(c) => flow.setChoice(i, c)}
              />
              <ImportPreview plan={target.summaryPlan} currency={target.bucket.currency} />
            </Card>
          );
        })}
        {ready.error && <p role="alert" className={styles.error}>{ready.error}</p>}
        <div className={styles.actions}>
          <Button variant="ghost" disabled={busy} onClick={flow.reset}>Annuler</Button>
          <Button variant="primary" disabled={busy || flow.planned.length === 0} onClick={flow.confirm}>
            {confirmLabel}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Importer un relevé">
      <DropZone onFiles={flow.selectFiles} disabled={state.step === "reading"} />
      {state.step === "reading" && (
        <p className={styles.hint} role="status">
          {state.progress.total > 1
            ? `Lecture des fichiers (${Math.min(state.progress.done + 1, state.progress.total)} / ${state.progress.total}).`
            : "Lecture du fichier."}
        </p>
      )}
      {state.step === "idle" && state.error && <p role="alert" className={styles.error}>{state.error}</p>}
      <SupportedFormats />
    </section>
  );
}
