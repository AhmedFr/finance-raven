import { Bell } from "lucide-react";
import { lazy, Suspense } from "react";
import { Card } from "../../../components/Card";
import { useInstanceStatus } from "../../../instance";
import { FALLBACK_TEXT, LOCAL_NOTE } from "./NotificationsCard.constants";
import styles from "./NotificationsCard.module.css";

const NotificationsSettings = lazy(() => import("../NotificationsSettings").then((m) => ({ default: m.NotificationsSettings })));

export function NotificationsCard() {
  const mode = useInstanceStatus((s) => s.mode);
  return (
    <Card icon={Bell} title="Notifications">
      {mode === "instance" ? (
        <Suspense fallback={<p className={styles.line}>{FALLBACK_TEXT}</p>}>
          <NotificationsSettings />
        </Suspense>
      ) : (
        <p className={styles.line} data-testid="notifications-local-note">{LOCAL_NOTE}</p>
      )}
    </Card>
  );
}
