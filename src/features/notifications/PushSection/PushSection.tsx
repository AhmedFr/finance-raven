import { useCallback } from "react";
import { Toggle } from "../../../components/Toggle";
import { ACCOUNT_OFF_HINT, NO_VAPID_HINT, PUSH_HINTS } from "./PushSection.constants";
import styles from "./PushSection.module.css";
import type { PushSectionProps } from "./PushSection.types";
import { usePushToggle } from "./usePushToggle";

export function PushSection({ prefs, server, onChange, onCommit }: PushSectionProps) {
  const onActive = useCallback(
    (active: boolean) => (active ? onCommit : onChange)((current) => ({ channels: { ...current.channels, push: active } })),
    [onChange, onCommit],
  );
  const { state, busy, error, available, toggle } = usePushToggle(server, onActive);
  const blocked = !available || state === null || state === "unsupported" || state === "denied" || busy;
  const accountOff = state === "subscribed" && !prefs.channels.push;
  const hint = !available ? NO_VAPID_HINT : accountOff ? ACCOUNT_OFF_HINT : state ? PUSH_HINTS[state] : undefined;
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
