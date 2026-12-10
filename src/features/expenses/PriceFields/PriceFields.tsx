import { useId } from "react";
import type { Currency } from "../../../domain/model.types";
import type { PricePeriod } from "../../../domain/expenses/expenses.types";
import type { PriceFieldsProps } from "./PriceFields.types";
import { Field } from "../../../components/Field";
import { CURRENCIES, FR } from "../../../i18n/fr";
import { EXPENSES_FR, PERIODS } from "../../../i18n/expenses";

export function PriceFields({ draft, onChange, planLabelText, dateLabelText, wideClassName }: PriceFieldsProps) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  return (
    <>
      <Field label={planLabelText} htmlFor={id("plan")} className={wideClassName}>
        <input id={id("plan")} value={draft.planLabel} placeholder="Ex. Premium" onChange={(e) => onChange({ planLabel: e.target.value })} />
      </Field>
      <Field label="Montant" htmlFor={id("amount")}>
        <input id={id("amount")} inputMode="decimal" value={draft.amount} onChange={(e) => onChange({ amount: e.target.value })} />
      </Field>
      <Field label="Devise" htmlFor={id("currency")}>
        <select id={id("currency")} value={draft.currency} onChange={(e) => onChange({ currency: e.target.value as Currency })}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{FR.currencies[c]}</option>)}
        </select>
      </Field>
      <Field label="Période" htmlFor={id("period")}>
        <select id={id("period")} value={draft.period} onChange={(e) => onChange({ period: e.target.value as PricePeriod })}>
          {PERIODS.map((p) => <option key={p} value={p}>{EXPENSES_FR.periods[p]}</option>)}
        </select>
      </Field>
      <Field label={dateLabelText} htmlFor={id("from")}>
        <input id={id("from")} type="date" value={draft.from} onChange={(e) => onChange({ from: e.target.value })} />
      </Field>
    </>
  );
}
