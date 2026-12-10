import { Button } from "../../../../components/Button";
import { Drawer } from "../../../../components/Drawer";
import { Field } from "../../../../components/Field";
import { formatDay } from "../../../../domain/format/format";
import { formatCents } from "../../format";
import { TransferList } from "../TransferList";
import type { SplitProposalSheetProps } from "./SplitProposalSheet.types";
import { SHEET_TEXTS } from "./SplitProposalSheet.constants";
import { useSplitProposalSheet } from "./useSplitProposalSheet";
import styles from "./SplitProposalSheet.module.css";

export function SplitProposalSheet(props: SplitProposalSheetProps) {
  const { subject, onClose } = props;
  const s = useSplitProposalSheet(props);
  const texts = SHEET_TEXTS[subject.request.kind];
  const isReceipt = subject.request.kind === "receipt";
  return (
    <Drawer open title={texts.title} onClose={onClose}>
      <div className={styles.body}>
        <p className={styles.summary}>
          <span className={styles.label}>{subject.label}</span>
          <span className="num">{formatCents(subject.amount)}</span>
          <span className={styles.date}>{formatDay(subject.date)}</span>
        </p>
        {s.showAccountSelect && (
          <Field label="Compte qui a reçu l'argent" htmlFor="proposal-account">
            <select id="proposal-account" value={s.accountId} onChange={(e) => s.setAccountId(e.target.value)}>
              <option value="">Aucun compte</option>
              {s.accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
          </Field>
        )}
        <ul className={styles.lines}>
          {s.lines.map((line) => (
            <li key={line.envelopeId} className={styles.line} data-testid="split-line">
              <label className={styles.label} htmlFor={`split-${line.envelopeId}`}>{line.label}</label>
              <input
                id={`split-${line.envelopeId}`}
                className={styles.input}
                inputMode="decimal"
                aria-label={`Montant pour ${line.label}`}
                value={line.value}
                onChange={(e) => s.setValue(line.envelopeId, e.target.value)}
              />
            </li>
          ))}
          {isReceipt && (
            <li className={styles.line} data-testid="split-unallocated">
              <span className={styles.label}>Non affecté</span>
              <span className="num">{formatCents(s.unallocated)}</span>
            </li>
          )}
        </ul>
        <TransferList transfers={s.transfers} accountLabel={s.accountLabel} />
        {s.error && <p role="alert" className={styles.error}>{s.error}</p>}
        <div className={styles.actions}>
          <Button variant="primary" block disabled={s.validated} onClick={s.validate}>{texts.validate}</Button>
          <Button variant="ghost" block onClick={onClose}>Plus tard</Button>
        </div>
      </div>
    </Drawer>
  );
}
