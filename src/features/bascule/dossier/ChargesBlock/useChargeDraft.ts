import { useState } from "react";
import type { FormEvent } from "react";
import { toNullableNumber } from "../../../../lib/numbers";
import type { ChargeInput } from "../../../../store/appStore.types";

export function useChargeDraft(defaultYear: number, onAdd: (input: ChargeInput) => void) {
  const [year, setYear] = useState(String(defaultYear));
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const parsedYear = toNullableNumber(year);
  const parsedAmount = toNullableNumber(amount);
  const valid = label.trim() !== "" && parsedYear !== null && parsedAmount !== null && parsedAmount >= 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid || parsedYear === null || parsedAmount === null) return;
    onAdd({ year: Math.round(parsedYear), label: label.trim(), amount: parsedAmount });
    setLabel("");
    setAmount("");
  };
  return { year, label, amount, setYear, setLabel, setAmount, valid, submit };
}
