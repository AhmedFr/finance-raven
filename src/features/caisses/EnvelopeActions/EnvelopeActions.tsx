import { useState } from "react";
import { Button } from "../../../components/Button";
import type { EnvelopeActionsProps } from "./EnvelopeActions.types";
import styles from "./EnvelopeActions.module.css";

export function EnvelopeActions({ onEdit, onDelete }: EnvelopeActionsProps) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className={styles.actions}>
      <Button onClick={onEdit}>Modifier</Button>
      {confirming ? (
        <>
          <p className={styles.warning}>Ses mouvements seront supprimés aussi.</p>
          <Button variant="danger" onClick={onDelete}>Confirmer la suppression</Button>
          <Button variant="ghost" onClick={() => setConfirming(false)}>Annuler</Button>
        </>
      ) : (
        <Button variant="danger" onClick={() => setConfirming(true)}>Supprimer la caisse</Button>
      )}
    </div>
  );
}
