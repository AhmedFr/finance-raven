import type { Currency } from "../model.types";
import type { FxToEur } from "./expenses.types";

export const amountToEur = (amount: number, currency: Currency, fx: FxToEur): number =>
  currency === "EUR" ? amount : amount * (fx[currency] ?? 1);
