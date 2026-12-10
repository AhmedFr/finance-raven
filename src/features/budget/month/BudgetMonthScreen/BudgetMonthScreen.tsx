import { ScreenHeader } from "../../../../components/ScreenHeader";
import { PageIntro } from "../../../guide/PageIntro";
import { Toast } from "../../../../components/Toast";
import { AutoShareCard } from "../AutoShareCard";
import { BudgetEmpty } from "../BudgetEmpty";
import { BudgetLineRow } from "../BudgetLineRow";
import { BudgetSummary } from "../BudgetSummary";
import { ExpenseLinkSuggestions } from "../ExpenseLinkSuggestions";
import { MonthSwitch } from "../MonthSwitch";
import { RuleApplyOffer } from "../RuleApplyOffer";
import { UncategorizedQueue } from "../UncategorizedQueue";
import { UnlinkedExpensesInfo } from "../UnlinkedExpensesInfo";
import styles from "./BudgetMonthScreen.module.css";
import { useBudgetMonth } from "./useBudgetMonth";

export function BudgetMonthScreen() {
  const m = useBudgetMonth();
  const { view } = m;
  return (
    <div className={styles.screen}>
      <ScreenHeader eyebrow="Budget" title="Budget du mois" intro={<PageIntro id="budget" />} />
      <MonthSwitch label={m.label} onPrevious={m.previous} onNext={m.next} />
      {view.status === "error" && <p role="alert" className={styles.error}>Impossible de charger tes transactions.</p>}
      {view.status === "ready" && !view.hasAccounts ? (
        <BudgetEmpty />
      ) : (
        <>
          <BudgetSummary budget={view.budget} />
          <AutoShareCard share={view.autoShare} />
          <section className={styles.lines} aria-label="Catégories du mois">
            <h2 className={styles.title}>Par catégorie</h2>
            {view.budget.lines.map((line) => <BudgetLineRow key={line.categoryId} line={line} />)}
          </section>
          <UncategorizedQueue {...m.queue}>
            <RuleApplyOffer {...m.offer} />
          </UncategorizedQueue>
          <ExpenseLinkSuggestions
            suggestions={m.suggestions}
            transactions={m.transactions}
            monthText={m.label}
            confirmingId={m.confirmingId}
            onConfirm={m.confirm}
          />
          <UnlinkedExpensesInfo count={view.unlinked.length} />
        </>
      )}
      {m.notice && <Toast message={m.notice} onClose={m.dismissNotice} />}
    </div>
  );
}
