import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { todayIso } from "../../../../domain/dates/dates";
import { useAppStore } from "../../../../store/appStore";
import { ChecklistRow } from "../ChecklistRow";
import { useChecklist } from "../useChecklist";
import styles from "./StartChecklist.module.css";

function StartChecklistCard() {
  const loadDemo = useAppStore((s) => s.loadDemo);
  const { status, entriesCount, skip, restore, hide } = useChecklist();
  const { doneCount, total, allSettled } = status;
  return (
    <div data-testid="start-checklist" data-tour="start-checklist">
      <Card tone="white" title="Bien démarrer" action={<Button size="sm" variant="ghost" onClick={hide}>Masquer</Button>}>
        <div className={styles.progress}>
          <p className={styles.count}>{doneCount} sur {total}</p>
          <div
            className={styles.track}
            role="progressbar"
            aria-label="Progression"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={doneCount}
          >
            <div className={styles.bar} style={{ width: `${total === 0 ? 0 : (doneCount / total) * 100}%` }} />
          </div>
        </div>
        <ul className={styles.list}>
          {status.steps.map((step) => (
            <ChecklistRow
              key={step.id}
              id={step.id}
              state={step.state}
              onSkip={skip}
              onRestore={restore}
              onLoadDemo={step.id === "start" && entriesCount === 0 ? () => loadDemo(todayIso()) : undefined}
            />
          ))}
        </ul>
        {allSettled && <p className={styles.settled}>Tout est prêt. Tu peux masquer cette liste.</p>}
      </Card>
    </div>
  );
}

export function StartChecklist() {
  const hidden = useAppStore((s) => s.guide.checklistHidden);
  if (hidden) return null;
  return <StartChecklistCard />;
}
