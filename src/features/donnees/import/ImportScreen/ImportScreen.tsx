import { Card } from "../../../../components/Card";
import { Button } from "../../../../components/Button";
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
    return (
      <section className={styles.section} aria-label="Format inconnu">
        <h2 className={styles.title}>Format inconnu</h2>
        <p className={styles.hint}>Je ne reconnais pas ce fichier. Indique à quoi correspond chaque colonne, je m'en souviendrai pour cette banque.</p>
        <ColumnMappingForm bytes={state.file.bytes} message={state.message} onSubmit={flow.submitMapping} onCancel={flow.reset} />
      </section>
    );
  }

  if (state.step === "ready" || state.step === "committing") {
    const ready = state.step === "ready" ? state : null;
    const busy = state.step === "committing";
    return (
      <section className={styles.section} aria-label="Aperçu de l'import">
        {ready && <ReaderBadge readerId={ready.result.readerId} />}
        {ready && ready.result.warnings.length > 0 && (
          <ul className={styles.warnings}>{ready.result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        )}
        {flow.planned.map((p, i) => (
          <Card key={p.group.currency} title={flow.planned.length > 1 ? `Lignes en ${p.group.currency}` : undefined}>
            {ready && (
              <ImportAccountPicker currency={p.group.currency} accounts={flow.accounts} choice={ready.choices[i]} onChange={(c) => flow.setChoice(i, c)} />
            )}
            <ImportPreview plan={p.plan} currency={p.group.currency} />
          </Card>
        ))}
        {ready?.error && <p role="alert" className={styles.error}>{ready.error}</p>}
        <div className={styles.actions}>
          <Button variant="ghost" disabled={busy} onClick={flow.reset}>Annuler</Button>
          <Button variant="primary" disabled={busy || flow.planned.length === 0} onClick={flow.confirm}>
            {busy ? "Import en cours" : "Confirmer l'import"}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Importer un relevé">
      <DropZone onFile={flow.selectFile} disabled={state.step === "reading"} />
      {state.step === "reading" && <p className={styles.hint} role="status">Lecture du fichier.</p>}
      {state.step === "idle" && state.error && <p role="alert" className={styles.error}>{state.error}</p>}
      <SupportedFormats />
    </section>
  );
}
