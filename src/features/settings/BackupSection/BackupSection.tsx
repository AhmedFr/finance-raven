import { DatabaseBackup } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { serializeBackup } from "../../../backup/backup";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { todayIso } from "../../../domain/dates/dates";
import { formatDay } from "../../../domain/format/format";
import { useInstanceStatus } from "../../../instance";
import { saveFile } from "../../../lib/download";
import { useAppStore } from "../../../store/appStore";
import { ImportBackupButton } from "../../backup/ImportBackupButton";
import { INSTANCE_LEDE, LOCAL_LEDE } from "./BackupSection.constants";
import styles from "./BackupSection.module.css";

export function BackupSection() {
  const instance = useInstanceStatus((s) => s.mode === "instance");
  const { profile, sources, entries, paid, bascule, expenses, lastExportAt, markExported } = useAppStore(
    useShallow((s) => ({ profile: s.profile, sources: s.sources, entries: s.entries, paid: s.paid, bascule: s.bascule, expenses: s.expenses, lastExportAt: s.lastExportAt, markExported: s.markExported })),
  );
  const exportNow = async () => {
    const now = new Date();
    const saved = await saveFile(`finance-raven-${todayIso(now)}.json`, serializeBackup({ profile, sources, entries, paid, bascule, expenses }, now));
    if (saved) markExported(now.toISOString());
  };
  return (
    <Card icon={DatabaseBackup} title="Sauvegarde">
      <p className={styles.lede}>{instance ? INSTANCE_LEDE : LOCAL_LEDE}</p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={exportNow}>Exporter (JSON)</Button>
        <ImportBackupButton />
      </div>
      <p className={styles.sub}>{lastExportAt ? `Dernier export : ${formatDay(lastExportAt.slice(0, 10))}` : "Jamais exporté."}</p>
    </Card>
  );
}
