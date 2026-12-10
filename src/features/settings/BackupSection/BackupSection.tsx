import { DatabaseBackup } from "lucide-react";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { exportBackupText } from "../../../data/statements/exportBackupText";
import { todayIso } from "../../../domain/dates/dates";
import { formatDay } from "../../../domain/format/format";
import { useInstanceStatus } from "../../../instance";
import { saveFile } from "../../../lib/download";
import { useAppStore } from "../../../store/appStore";
import { ImportBackupButton } from "../../backup/ImportBackupButton";
import { EXPORT_ERROR, INSTANCE_LEDE, LOCAL_LEDE } from "./BackupSection.constants";
import styles from "./BackupSection.module.css";

export function BackupSection() {
  const instance = useInstanceStatus((s) => s.mode === "instance");
  const { profile, sources, entries, paid, bascule, expenses, caisses, patrimoine, budget, control, guide, lastExportAt, markExported } = useAppStore(
    useShallow((s) => ({ profile: s.profile, sources: s.sources, entries: s.entries, paid: s.paid, bascule: s.bascule, expenses: s.expenses, caisses: s.caisses, patrimoine: s.patrimoine, budget: s.budget, control: s.control, guide: s.guide, lastExportAt: s.lastExportAt, markExported: s.markExported })),
  );
  const [error, setError] = useState<string | null>(null);
  const exportNow = async () => {
    const now = new Date();
    setError(null);
    try {
      const text = await exportBackupText({ profile, sources, entries, paid, bascule, expenses, caisses, budget, patrimoine, control, guide }, now);
      const saved = await saveFile(`finance-raven-${todayIso(now)}.json`, text);
      if (saved) markExported(now.toISOString());
    } catch {
      setError(EXPORT_ERROR);
    }
  };
  return (
    <Card icon={DatabaseBackup} title="Sauvegarde">
      <p className={styles.lede}>{instance ? INSTANCE_LEDE : LOCAL_LEDE}</p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={exportNow}>Exporter (JSON)</Button>
        <ImportBackupButton />
      </div>
      {error && <p role="alert" className={styles.sub}>{error}</p>}
      <p className={styles.sub}>{lastExportAt ? `Dernier export : ${formatDay(lastExportAt.slice(0, 10))}` : "Jamais exporté."}</p>
    </Card>
  );
}
