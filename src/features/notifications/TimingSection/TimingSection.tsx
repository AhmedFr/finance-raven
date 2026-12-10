import { useId } from "react";
import { Field } from "../../../components/Field";
import { Toggle } from "../../../components/Toggle";
import { NumberField } from "../../settings/NumberField";
import { DEFAULT_QUIET_HOURS, LIMITS } from "../NotificationsSettings/NotificationsSettings.constants";
import type { PrefsSectionProps } from "../NotificationsSettings/sectionProps.types";
import styles from "./TimingSection.module.css";

const clamp = (value: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, value)));

export function TimingSection({ prefs, onChange }: PrefsSectionProps) {
  const startId = useId();
  const endId = useId();
  const quiet = prefs.quietHours;
  return (
    <section className={styles.group} aria-label="Délais et heures calmes">
      <h3 className={styles.title}>Délais</h3>
      <NumberField
        key={`lead-${prefs.leadDays}`}
        label="Jours d'avance pour les échéances"
        value={prefs.leadDays}
        onCommit={(v) => onChange({ leadDays: clamp(v, LIMITS.leadDays.min, LIMITS.leadDays.max) })}
      />
      <NumberField
        key={`grace-${prefs.paymentGraceDays}`}
        label="Jours de grâce pour un paiement attendu"
        value={prefs.paymentGraceDays}
        onCommit={(v) => onChange({ paymentGraceDays: clamp(v, LIMITS.paymentGraceDays.min, LIMITS.paymentGraceDays.max) })}
      />
      <NumberField
        key={`day-${prefs.statementDay}`}
        label="Relevé attendu à partir du"
        hint="Jour du mois (1 à 28) à partir duquel le relevé du mois précédent est attendu."
        min={1}
        value={prefs.statementDay}
        onCommit={(v) => onChange({ statementDay: clamp(v, LIMITS.statementDay.min, LIMITS.statementDay.max) })}
      />
      <Toggle
        label="Heures calmes"
        hint="Pas de notification pendant cette plage horaire."
        checked={quiet !== null}
        onChange={(checked) => onChange({ quietHours: checked ? DEFAULT_QUIET_HOURS : null })}
      />
      {quiet && (
        <div className={styles.times}>
          <Field label="Début" htmlFor={startId}>
            <input id={startId} type="time" value={quiet.start} onChange={(e) => e.target.value && onChange({ quietHours: { ...quiet, start: e.target.value } })} />
          </Field>
          <Field label="Fin" htmlFor={endId}>
            <input id={endId} type="time" value={quiet.end} onChange={(e) => e.target.value && onChange({ quietHours: { ...quiet, end: e.target.value } })} />
          </Field>
        </div>
      )}
    </section>
  );
}
