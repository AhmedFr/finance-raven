import { useId } from "react";
import { RotateCcw } from "lucide-react";
import type { SimulatorControlsProps } from "./SimulatorControls.types";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import { NumberControl } from "../NumberControl";
import { ShareControl } from "../ShareControl";
import { SIM_FR as T } from "../simulator.constants";
import styles from "./SimulatorControls.module.css";

export function SimulatorControls({ years, year, values, revenueHint, chargesHint, onYearChange, onChange, onReset }: SimulatorControlsProps) {
  const yearId = useId();
  return (
    <>
      <div className={styles.grid}>
        <Field label={T.year} htmlFor={yearId}>
          <select id={yearId} value={year} onChange={(e) => onYearChange(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </Field>
        <NumberControl label={T.revenue} value={values.revenue} hint={revenueHint} onCommit={(v) => onChange({ revenueOverride: v })} />
        <ShareControl label={T.salaryShare} value={values.salaryShare} onChange={(v) => onChange({ salaryShare: v })} />
        <ShareControl label={T.dividendShare} value={values.dividendShare} onChange={(v) => onChange({ dividendShare: v })} />
        <NumberControl label={T.charges} value={values.annualCharges} hint={chargesHint} onCommit={(v) => onChange({ annualCharges: v })} />
        <NumberControl label={T.parts} value={values.fiscalParts} step={0.5} onCommit={(v) => onChange({ fiscalParts: v })} />
        <NumberControl label={T.other} value={values.otherHouseholdIncome} onCommit={(v) => onChange({ otherHouseholdIncome: v })} />
      </div>
      <Button className={styles.reset} onClick={onReset}><RotateCcw size={16} aria-hidden="true" />{T.reset}</Button>
    </>
  );
}
