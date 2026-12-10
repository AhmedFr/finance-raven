import { Pill } from "../../../../components/Pill";
import { READERS } from "../../../../domain/statements/readers";
import styles from "./SupportedFormats.module.css";

export function SupportedFormats() {
  return (
    <section className={styles.section} aria-label="Formats pris en charge">
      <h2 className={styles.title}>Formats pris en charge</h2>
      <ul className={styles.list}>
        {READERS.map((r) => (
          <li key={r.id} className={styles.item}>
            <span className={styles.label}>{r.label}</span>
            {!r.verified && <Pill tone="warn">Format à confirmer</Pill>}
          </li>
        ))}
      </ul>
      <p className={styles.hint}>Un autre fichier CSV ? Tu pourras indiquer les colonnes toi-même, elles seront retenues pour la prochaine fois.</p>
    </section>
  );
}
