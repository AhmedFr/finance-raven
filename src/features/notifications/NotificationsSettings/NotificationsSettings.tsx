import { Button } from "../../../components/Button";
import { Toast } from "../../../components/Toast";
import { AlertsSection } from "../AlertsSection";
import { EmailSection } from "../EmailSection";
import { HistoryList } from "../HistoryList";
import { PushSection } from "../PushSection";
import { TestSection } from "../TestSection";
import { TimingSection } from "../TimingSection";
import { MESSAGES } from "./NotificationsSettings.constants";
import styles from "./NotificationsSettings.module.css";
import { useNotificationSettings } from "./useNotificationSettings";

export function NotificationsSettings() {
  const model = useNotificationSettings();
  const { status, data, busy, dirty, patch } = model;
  if (status === "loading") return <p className={styles.line}>{MESSAGES.loading}</p>;
  if (status === "error" || !data) {
    return (
      <div className={styles.stack}>
        <p role="alert" className={styles.error}>{MESSAGES.loadFailed}</p>
        <div className={styles.actions}><Button variant="ghost" onClick={model.retry}>{MESSAGES.retry}</Button></div>
      </div>
    );
  }
  const { draft, server } = data;
  return (
    <div className={styles.stack}>
      <PushSection prefs={draft} server={server} onChange={patch} onCommit={model.commit} />
      <EmailSection prefs={draft} server={server} onChange={patch} />
      <AlertsSection prefs={draft} onChange={patch} />
      <TimingSection prefs={draft} onChange={patch} />
      {model.error && <p role="alert" className={styles.error}>{model.error}</p>}
      <div className={styles.actions}>
        <Button disabled={busy !== "idle" || !dirty} onClick={model.save}>{busy === "saving" ? MESSAGES.saving : MESSAGES.save}</Button>
      </div>
      <TestSection busy={busy === "testing"} dirty={dirty} result={model.testResult} onSend={model.sendTest} />
      <HistoryList items={model.history} />
      {model.toast && <Toast message={model.toast} onClose={model.closeToast} />}
    </div>
  );
}
