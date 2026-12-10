import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "../../../../components/Button";
import { ScreenHeader } from "../../../../components/ScreenHeader";
import { PageIntro } from "../../../guide/PageIntro";
import { Toast } from "../../../../components/Toast";
import { confirmRepayment } from "../../../../data/budget";
import { todayIso } from "../../../../domain/dates/dates";
import { useNotice } from "../../categories/useNotice";
import { DebtCard } from "../DebtCard";
import { DebtSheet, type DebtSheetState } from "../DebtSheet";
import { useDebtsModel } from "./useDebtsModel";
import styles from "./DebtsScreen.module.css";

export function DebtsScreen() {
  const today = todayIso();
  const m = useDebtsModel(today);
  const { notice, show, dismiss } = useNotice();
  const [sheet, setSheet] = useState<DebtSheetState>({ mode: "closed" });
  const [error, setError] = useState<string | null>(null);
  const confirm = async (s: Parameters<typeof confirmRepayment>[0]) => {
    setError(null);
    try { await confirmRepayment(s); show("Remboursement enregistré"); } catch { setError("Le remboursement n'a pas pu être enregistré, réessaie."); }
  };
  return (
    <section className={styles.screen}>
      <ScreenHeader eyebrow="Budget" title="Dettes" intro={<PageIntro id="dettes" />} />
      <div>
        <Button variant="primary" onClick={() => setSheet({ mode: "new" })}><Plus size={18} aria-hidden="true" />Ajouter une dette</Button>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {m.cards.length === 0 && <p className={styles.empty}>Aucune dette enregistrée.</p>}
      {m.cards.map((c) => (
        <DebtCard
          key={c.debt.id} debt={c.debt} summary={c.summary} suggestions={c.suggestions} today={today}
          onEdit={() => setSheet({ mode: "edit", id: c.debt.id })}
          onAddRepayment={(input) => { if (m.addRepayment(c.debt.id, input)) show("Remboursement enregistré"); }}
          onRemoveRepayment={(id) => m.removeRepayment(c.debt.id, id)}
          onConfirmSuggestion={confirm}
        />
      ))}
      <DebtSheet state={sheet} today={today} onClose={() => setSheet({ mode: "closed" })} />
      {notice && <Toast message={notice} onClose={dismiss} />}
    </section>
  );
}
