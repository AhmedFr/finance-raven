import { Pill } from "../../../components/Pill";
import { formatDay } from "../../../domain/format/format";
import { formatAmount } from "../money";
import { SCOPE_LABELS } from "../../donnees/accounts/AccountForm/AccountForm.constants";
import type { AccountLineViewProps } from "./AccountsCard.types";
import { lineAmount } from "./AccountsCard.utils";
import styles from "./AccountsCard.module.css";

export function AccountLineView({ line }: AccountLineViewProps) {
  const detail = lineAmount(line, formatAmount, formatAmount, formatDay);
  return (
    <li className={styles.item}>
      <div className={styles.head}>
        <span className={styles.name}>{line.bank} {line.label}</span>
        <Pill tone={line.scope === "pro" ? "good" : "neutral"}>{SCOPE_LABELS[line.scope]}</Pill>
      </div>
      <p className={line.status === "ok" ? styles.amount : styles.warn}>{detail.main}</p>
      {detail.sub && <p className={styles.sub}>{detail.sub}</p>}
    </li>
  );
}
