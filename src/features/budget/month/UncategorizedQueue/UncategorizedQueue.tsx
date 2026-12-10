import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { Button } from "../../../../components/Button";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../../donnees/format";
import { CategoryChips } from "../CategoryChips";
import { SHORTCUT_KEYS } from "./UncategorizedQueue.constants";
import type { UncategorizedQueueProps } from "./UncategorizedQueue.types";
import styles from "./UncategorizedQueue.module.css";

export function UncategorizedQueue(p: UncategorizedQueueProps) {
  const { item } = p;
  const queueRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);
  const hadItem = useRef(false);
  const itemId = item?.transaction.id ?? null;
  useEffect(() => {
    if (itemId === null) {
      if (hadItem.current) doneRef.current?.focus();
    } else if (hadItem.current) {
      const queue = queueRef.current;
      const active = document.activeElement;
      if (queue && (active === null || active === document.body || !queue.contains(active))) queue.focus();
    }
    hadItem.current = itemId !== null;
  }, [itemId]);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = (SHORTCUT_KEYS as readonly string[]).indexOf(e.key);
    const typing = e.target instanceof HTMLInputElement && e.target.type === "text";
    if (index < 0 || typing || e.ctrlKey || e.metaKey || e.altKey || !item || p.busy) return;
    const chip = p.chips[index];
    if (!chip || (p.ruleOn && p.match.trim() === "")) return;
    e.preventDefault();
    p.onPick(chip.id);
  };
  const noRuleMatch = p.ruleOn && p.match.trim() === "";
  return (
    <section className={styles.section} aria-label="À classer">
      <h2 className={styles.title}>À classer</h2>
      <p className={styles.count} data-testid="uncategorized-count">
        {p.count} {p.count > 1 ? "transactions" : "transaction"} à classer
      </p>
      {p.hasInflows && (
        <label className={styles.check}>
          <input type="checkbox" checked={p.showInflows} onChange={(e) => p.onShowInflowsChange(e.target.checked)} />
          <span>Afficher aussi les entrées</span>
        </label>
      )}
      {item && (
        <div ref={queueRef} tabIndex={-1} className={styles.queue} data-testid="uncategorized-queue" onKeyDown={onKeyDown}>
          <div className={styles.item} data-testid="uncategorized-item">
            <div className={styles.names}>
              <strong className={styles.label}>{item.transaction.counterparty || item.transaction.rawLabel}</strong>
              <span className={styles.sub}>{formatDay(item.transaction.date)} · {p.accountLabel}</span>
            </div>
            <span className={`${styles.amount} num`}>{formatAmount(item.transaction.amount, item.transaction.currency)}</span>
          </div>
          <CategoryChips categories={p.chips} disabled={p.busy || noRuleMatch} onPick={p.onPick} />
          <label className={styles.check}>
            <input type="checkbox" checked={p.ruleOn} onChange={(e) => p.onRuleToggle(e.target.checked)} />
            <span>Toujours classer ainsi</span>
          </label>
          {p.ruleOn && (
            <label className={styles.match}>
              <span>Le libellé contient</span>
              <input type="text" value={p.match} onChange={(e) => p.onMatchChange(e.target.value)} className={styles.input} />
            </label>
          )}
          <Button size="sm" variant="ghost" onClick={p.onSkip}>Passer</Button>
        </div>
      )}
      {!item && <p ref={doneRef} tabIndex={-1} role="status" className={styles.done}>Tout est classé pour ce mois.</p>}
      {p.children}
    </section>
  );
}
