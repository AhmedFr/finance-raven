import { Plus, Trash2 } from "lucide-react";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { cx } from "../../../lib/cx";
import type { RuleRemainderSectionProps } from "./RuleRemainderSection.types";
import styles from "./RuleRemainderSection.module.css";

export function RuleRemainderSection({ envelopes, shares, total, onChange, onAdd, onRemove }: RuleRemainderSectionProps) {
  const label = (id: string) => envelopes.find((e) => e.id === id)?.label ?? "caisse";
  return (
    <Card title="3. Le reste">
      <div className={styles.rows}>
        {shares.map((s, i) => (
          <div key={i} className={styles.row}>
            <select aria-label={`Caisse du reste ${i + 1}`} value={s.envelopeId} onChange={(e) => onChange(i, { envelopeId: e.target.value })}>
              <option value="">Choisir</option>
              {envelopes.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
            </select>
            <input aria-label={`Pourcentage pour ${label(s.envelopeId)}`} inputMode="decimal" value={s.percent} onChange={(e) => onChange(i, { percent: e.target.value })} />
            <label className={styles.cap}>
              <input type="checkbox" aria-label={`S'arrête à l'objectif pour ${label(s.envelopeId)}`} checked={s.capAtGoal} onChange={(e) => onChange(i, { capAtGoal: e.target.checked })} />
              <span aria-hidden="true">S'arrête à l'objectif</span>
            </label>
            <button type="button" className={styles.remove} aria-label={`Retirer ${label(s.envelopeId)}`} onClick={() => onRemove(i)}>
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <div className={styles.footer}>
        <Button onClick={onAdd}><Plus size={18} aria-hidden="true" />Ajouter une caisse au reste</Button>
        <p className={cx(styles.total, total > 100 && styles.over)} data-testid="remainder-total">Total : {total} %</p>
      </div>
    </Card>
  );
}
