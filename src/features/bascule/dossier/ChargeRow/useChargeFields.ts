import { useState } from "react";
import type { ChargeRowProps } from "./ChargeRow.types";
import { parseChargeAmount, parseChargeYear } from "./chargeRow.validation";

export function useChargeFields({ charge, onChange }: Pick<ChargeRowProps, "charge" | "onChange">) {
  const [year, setYear] = useState(String(charge.year));
  const [label, setLabel] = useState(charge.label);
  const [amount, setAmount] = useState(String(charge.amount));

  const commitYear = () => {
    const parsed = parseChargeYear(year);
    if (parsed === null) setYear(String(charge.year));
    else if (parsed !== charge.year) onChange({ year: parsed });
  };
  const commitLabel = () => {
    if (label !== charge.label) onChange({ label });
  };
  const commitAmount = () => {
    const parsed = parseChargeAmount(amount);
    if (parsed === null) setAmount(String(charge.amount));
    else if (parsed !== charge.amount) onChange({ amount: parsed });
  };
  return { year, label, amount, setYear, setLabel, setAmount, commitYear, commitLabel, commitAmount };
}
