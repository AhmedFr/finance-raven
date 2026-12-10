import { useCallback } from "react";
import { Toggle } from "../../../components/Toggle";
import { NO_VAPID_HINT, PUSH_HINTS } from "./PushSection.constants";
import styles from "./PushSection.module.css";
import type { PushSectionProps } from "./PushSection.types";
import { usePushToggle } from "./usePushToggle";

export function PushSection({ server, onChange }: PushSectionProps) {
  const onActive = useCallback((active: boolean) => onChange((current) => ({ channels: { ...current.channels, push: active } })), [onChange]);
  const { state, busy, error, available, toggle } = usePushToggle(server, onActive);
  const blocked = !available || state === null || state === "unsupported" || state === "denied" || busy;
  const hint = !available ? NO_VAPID_HINT : state ? PUSH_HINTS[state] : undefined;
  return (
    <section className={styles.group} aria-label="Sur cet appareil">
      <h3 className={styles.title}>Sur cet appareil</h3>
      <div className={blocked && !busy ? styles.blocked : undefined}>
        <Toggle label="Notifications push" hint={hint} checked={state === "subscribed"} onChange={(checked) => !blocked && toggle(checked)} />
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </section>
  );
}
