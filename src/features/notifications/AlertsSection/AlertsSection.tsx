import { ALERT_KIND_LABELS } from "../../../domain/notifications";
import { ALERT_KINDS } from "../../../instance/api/notificationsContract";
import { Toggle } from "../../../components/Toggle";
import type { PrefsSectionProps } from "../NotificationsSettings/sectionProps.types";
import styles from "./AlertsSection.module.css";

export function AlertsSection({ prefs, onChange }: PrefsSectionProps) {
  return (
    <section className={styles.group} aria-label="Alertes">
      <h3 className={styles.title}>Alertes</h3>
      {ALERT_KINDS.map((kind) => (
        <Toggle
          key={kind}
          label={ALERT_KIND_LABELS[kind]}
          checked={prefs.alerts[kind]}
          onChange={(checked) => onChange((current) => ({ alerts: { ...current.alerts, [kind]: checked } }))}
        />
      ))}
    </section>
  );
}
