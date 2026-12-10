import { useState, type FormEvent } from "react";
import type { CancelFormArgs } from "./CancelForm.types";
import { endOfMonthIso, monthIndexOfIso } from "../../../domain/dates/dates";
import { DATE_ERROR } from "./CancelForm.constants";

export const lastDayOfCurrentMonth = (today: string): string => endOfMonthIso(monthIndexOfIso(today));

export function useCancelForm({ subscription, today, onSubmit }: CancelFormArgs) {
  const [date, setDate] = useState(() => subscription.endDate ?? lastDayOfCurrentMonth(today));
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!date) { setError(DATE_ERROR); return; }
    onSubmit(date);
  };
  return { date, setDate, submit, error };
}
