import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Button } from "../../../../components/Button";
import { Toast } from "../../../../components/Toast";
import { SuggestionCard } from "../SuggestionCard";
import { TransactionFilters } from "../TransactionFilters";
import { TransactionRow } from "../TransactionRow";
import { TransactionSheet } from "../TransactionSheet";
import { NOTICE_MS } from "./TransactionsScreen.constants";
import styles from "./TransactionsScreen.module.css";
import { useTransactionsModel } from "./useTransactionsModel";

export function TransactionsScreen() {
  const m = useTransactionsModel();
  const [openId, setOpenId] = useState<string | null>(null);
  const { notice, dismissNotice } = m;
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismissNotice, NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);
  const accountLabel = (id: string) => m.accounts.find((a) => a.id === id)?.label ?? "";

  return (
    <section className={styles.section} aria-label="Transactions">
      {m.status === "error" && <p role="alert" className={styles.error}>{m.error ?? "Impossible de charger tes transactions."}</p>}
      {m.suggestions.length > 0 && (
        <section className={styles.suggestions} aria-label="Rapprochements proposés">
          <h2 className={styles.title}>Rapprochements proposés</h2>
          {m.suggestions.map((s) => (
            <SuggestionCard
              key={s.id}
              suggestion={s}
              transaction={m.transactions.find((t) => t.id === s.transactionId)!}
              entry={s.kind === "receipt" ? m.entries.find((e) => e.id === s.entryId) ?? null : null}
              busy={m.confirming === s.id}
              onConfirm={() => m.confirm(s.id)}
            />
          ))}
        </section>
      )}
      <Link to="/budget" className={styles.link}>Voir le budget</Link>
      <TransactionFilters accounts={m.accounts} value={m.filters} onChange={m.patchFilters} />
      <p className={styles.count} data-testid="transactions-count">{m.filtered.length} transactions</p>
      <div className={styles.list}>
        {m.visible.map((t) => (
          <TransactionRow key={t.id} transaction={t} accountLabel={accountLabel(t.accountId)} onOpen={() => setOpenId(t.id)} />
        ))}
      </div>
      {m.hasMore && <Button onClick={m.showMore}>Afficher plus</Button>}
      <TransactionSheet transactionId={openId} onClose={() => setOpenId(null)} />
      {notice && <Toast message={notice} onClose={dismissNotice} />}
    </section>
  );
}
