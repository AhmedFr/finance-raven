import { Pill } from "../../../../components/Pill";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../format";
import { SCOPE_LABELS } from "../AccountForm/AccountForm.constants";
import type { AccountRowProps } from "./AccountRow.types";
import { balanceNote } from "./balanceNote";
import styles from "./AccountRow.module.css";

export function AccountRow({ account, balance, lastStatement, onOpen }: AccountRowProps) {
  return (
    <button type="button" className={styles.row} data-testid="account-row" aria-label={`Modifier le compte ${account.label}`} onClick={onOpen}>
      <span className={styles.names}>
        <strong className={styles.label}>{account.label}</strong>
        <span className={styles.sub}>{account.bank}</span>
        <span className={styles.sub}>{lastStatement ? `Dernier relevé : ${formatDay(lastStatement)}` : "Aucun relevé importé"}</span>
      </span>
      <span className={styles.amount}>
        <span className={`${styles.balance} num`} data-testid="account-balance">
          {balance ? formatAmount(balance.amount, account.currency) : "Solde inconnu"}
        </span>
        {balance && <span className={styles.note}>{balanceNote(balance, lastStatement)}</span>}
      </span>
      <span className={styles.scope}>
        <Pill tone={account.scope === "pro" ? "good" : "neutral"}>{SCOPE_LABELS[account.scope]}</Pill>
      </span>
    </button>
  );
}
