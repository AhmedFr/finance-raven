import { useId } from "react";
import { Field } from "../../../../components/Field";
import type { AccountScope } from "../../../../domain/statements/statements.types";
import { SCOPE_LABELS, SCOPES } from "../../accounts/AccountForm/AccountForm.constants";
import type { ImportAccountPickerProps } from "./ImportAccountPicker.types";
import styles from "./ImportAccountPicker.module.css";

const NEW_VALUE = "__new";

export function ImportAccountPicker({ currency, accounts, choice, onChange }: ImportAccountPickerProps) {
  const uid = useId();
  const options = accounts.filter((a) => a.currency === currency);
  const value = choice.mode === "new" ? NEW_VALUE : choice.accountId;
  const select = (next: string) =>
    onChange(next === NEW_VALUE ? { ...choice, mode: "new" } : { ...choice, mode: "existing", accountId: next });
  return (
    <div className={styles.picker}>
      <Field label="Compte" htmlFor={`${uid}-account`}>
        <select id={`${uid}-account`} data-testid="import-account" value={value} onChange={(e) => select(e.target.value)}>
          {options.map((a) => <option key={a.id} value={a.id}>{a.label} ({a.bank})</option>)}
          <option value={NEW_VALUE}>Nouveau compte</option>
        </select>
      </Field>
      {choice.mode === "new" && (
        <>
          <Field label="Nom du compte" htmlFor={`${uid}-label`}>
            <input id={`${uid}-label`} value={choice.label} onChange={(e) => onChange({ ...choice, label: e.target.value })} />
          </Field>
          <Field label="Usage" htmlFor={`${uid}-scope`}>
            <select id={`${uid}-scope`} value={choice.scope} onChange={(e) => onChange({ ...choice, scope: e.target.value as AccountScope })}>
              {SCOPES.map((s) => <option key={s} value={s}>{SCOPE_LABELS[s]}</option>)}
            </select>
          </Field>
        </>
      )}
    </div>
  );
}
