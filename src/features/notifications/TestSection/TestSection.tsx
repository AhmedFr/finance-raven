import { Button } from "../../../components/Button";
import { CHANNEL_NAMES } from "../NotificationsSettings/NotificationsSettings.constants";
import { DIRTY_HINT, EMPTY_RESULT } from "./TestSection.constants";
import styles from "./TestSection.module.css";
import type { TestSectionProps } from "./TestSection.types";

export function TestSection({ busy, dirty, result, onSend }: TestSectionProps) {
  return (
    <section className={styles.group} aria-label="Test">
      <div className={styles.actions}>
        <Button variant="secondary" disabled={busy} onClick={onSend}>{busy ? "Envoi…" : "Envoyer une notification de test"}</Button>
      </div>
      {dirty && <p className={styles.hint}>{DIRTY_HINT}</p>}
      {result && result.results.length === 0 && <p className={styles.line}>{EMPTY_RESULT}</p>}
      {result && result.results.length > 0 && (
        <ul className={styles.results} aria-label="Résultat du test">
          {result.results.map((r) => (
            <li key={r.channel} data-testid="test-result" className={r.ok ? styles.ok : styles.ko}>
              {CHANNEL_NAMES[r.channel]} : {r.ok ? "envoyé" : "échec"}{r.detail ? ` (${r.detail})` : ""}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
