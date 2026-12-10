import { useState } from "react";
import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { applyRulesToPast, useRulesPreview } from "../../../../data/budget";
import type { ApplyPreviewProps } from "./ApplyPreview.types";
import { previewText } from "./previewText";
import styles from "./ApplyPreview.module.css";

export function ApplyPreview({ onApplied }: ApplyPreviewProps) {
  const count = useRulesPreview().patches.length;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apply = async () => {
    setBusy(true);
    setError(null);
    try { onApplied(await applyRulesToPast()); } catch { setError("L'application des règles a échoué, réessaie."); }
    setBusy(false);
  };
  return (
    <div data-testid="apply-preview">
      <Card title="Appliquer aux transactions passées">
        <p className={styles.text}>{previewText(count)}</p>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <Button variant="primary" disabled={count === 0 || busy} onClick={apply}>Appliquer les règles</Button>
      </Card>
    </div>
  );
}
