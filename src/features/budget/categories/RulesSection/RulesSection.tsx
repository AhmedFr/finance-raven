import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "../../../../components/Button";
import { ApplyPreview } from "../ApplyPreview";
import { appliedText } from "../ApplyPreview/previewText";
import { RuleRow } from "../RuleRow";
import { RuleSheet, type RuleSheetState } from "../RuleSheet";
import type { RulesSectionProps } from "./RulesSection.types";
import { useRulesModel } from "./useRulesModel";
import styles from "./RulesSection.module.css";

export function RulesSection({ onNotice }: RulesSectionProps) {
  const m = useRulesModel();
  const [sheet, setSheet] = useState<RuleSheetState>({ mode: "closed" });
  return (
    <section className={styles.section} aria-labelledby="rules-heading">
      <h2 id="rules-heading" className={styles.title}>Règles</h2>
      <p className={styles.hint}>Une règle classe les nouvelles transactions dont le libellé contient son texte. La première règle de la liste qui correspond gagne.</p>
      {m.rows.length === 0 ? (
        <p className={styles.hint}>Aucune règle pour l'instant.</p>
      ) : (
        <ul className={styles.list}>
          {m.rows.map((r, i) => (
            <RuleRow
              key={r.rule.id} rule={r.rule} categoryLabel={r.categoryLabel} accountLabel={r.accountLabel}
              isFirst={i === 0} isLast={i === m.rows.length - 1}
              onMove={(d) => m.moveRule(r.rule.id, d)} onEdit={() => setSheet({ mode: "edit", id: r.rule.id })} onDelete={() => m.removeRule(r.rule.id)}
            />
          ))}
        </ul>
      )}
      <div>
        <Button onClick={() => setSheet({ mode: "new" })}><Plus size={18} aria-hidden="true" />Ajouter une règle</Button>
      </div>
      <ApplyPreview onApplied={(n) => onNotice(appliedText(n))} />
      <RuleSheet state={sheet} onClose={() => setSheet({ mode: "closed" })} />
    </section>
  );
}
