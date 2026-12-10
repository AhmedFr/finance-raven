import { Server } from "lucide-react";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { passkeyCountLabel, SYNC_LABELS } from "./InstanceSection.constants";
import styles from "./InstanceSection.module.css";
import { useInstanceSection } from "./useInstanceSection";

export function InstanceSection() {
  const { active, email, sync, passkeyAvailable, passkeyCount, error, busy, add, signOut } = useInstanceSection();
  if (!active) return null;
  return (
    <Card icon={Server} title="Instance">
      {email && <p className={styles.line} data-testid="instance-user">Connecté en tant que {email}</p>}
      <p className={styles.line} data-testid="sync-status">{SYNC_LABELS[sync]}</p>
      {passkeyCount !== null && <p className={styles.line}>{passkeyCountLabel(passkeyCount)}</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        {passkeyAvailable && <Button variant="secondary" disabled={busy} onClick={add}>Ajouter une passkey</Button>}
        <Button disabled={busy} onClick={signOut}>Se déconnecter</Button>
      </div>
    </Card>
  );
}
