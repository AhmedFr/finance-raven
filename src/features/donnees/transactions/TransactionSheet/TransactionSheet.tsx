import { Drawer } from "../../../../components/Drawer";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../format";
import { CategorySection } from "../CategorySection";
import { CreateEntryForm } from "../CreateEntryForm";
import { DebtSection } from "../DebtSection";
import { ExpenseLinkSection } from "../ExpenseLinkSection";
import { TransferSection } from "../TransferSection";
import type { TransactionSheetProps } from "./TransactionSheet.types";
import { useTransactionSheet } from "./useTransactionSheet";
import styles from "./TransactionSheet.module.css";

export function TransactionSheet({ transactionId, onClose }: TransactionSheetProps) {
  const s = useTransactionSheet(transactionId, onClose);
  const t = s.transaction;
  return (
    <Drawer open={transactionId !== null && t !== null} title="Transaction" onClose={onClose}>
      {t && (
        <div className={styles.body}>
          <dl className={styles.details}>
            <dt>Libellé</dt><dd className={styles.value}>{t.rawLabel}</dd>
            {t.counterparty && <><dt>Contrepartie</dt><dd className={styles.value}>{t.counterparty}</dd></>}
            <dt>Date</dt><dd>{formatDay(t.date)}</dd>
            <dt>Compte</dt><dd className={styles.value}>{s.accountLabel(t.accountId)}</dd>
            <dt>Montant</dt><dd className="num">{formatAmount(t.amount, t.currency)}</dd>
          </dl>
          <CategorySection
            key={`category-${t.id}`} categories={s.budget.options} categoryId={t.categoryId} ruled={t.categoryRuleId !== null}
            suggestedMatch={s.budget.suggestedMatch} busy={s.busy} onChange={s.budget.setCategory} onCreateRule={s.budget.createRule}
          />
          {s.budget.showExpenses && (
            <ExpenseLinkSection
              linkedLabel={s.budget.linkedLabel} linkedMissing={s.budget.linkedMissing} suggestions={s.budget.suggestions} busy={s.busy}
              onUnlink={s.budget.unlink} onLink={s.budget.link} onCreatePurchase={s.budget.createPurchase}
            />
          )}
          {s.budget.creditor !== null && <DebtSection creditor={s.budget.creditor} busy={s.busy} onConfirm={s.budget.confirmRepayment} />}
          <TransferSection paired={t.transferPairId !== null} candidates={s.candidates} busy={s.busy} onUnpair={s.unpair} onPair={s.pair} />
          {s.draft && (
            <section className={styles.section} aria-label="Créer un encaissement">
              <h3 className={styles.title}>Créer un encaissement</h3>
              <CreateEntryForm key={t.id} draft={s.draft} sources={s.sources} busy={s.busy} onSubmit={s.create} />
            </section>
          )}
          {s.error && <p role="alert" className={styles.error}>{s.error}</p>}
        </div>
      )}
    </Drawer>
  );
}
