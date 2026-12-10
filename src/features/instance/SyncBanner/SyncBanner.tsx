import { useInstanceStatus } from "../../../instance";
import styles from "./SyncBanner.module.css";

export function SyncBanner() {
  const offline = useInstanceStatus((s) => s.sync === "offline");
  if (!offline) return null;
  return (
    <div className={styles.banner} role="status" data-testid="offline-banner">
      Hors ligne : tu vois la dernière copie enregistrée. Tes modifications ne seront pas enregistrées.
    </div>
  );
}
