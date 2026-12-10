import type { Account } from "../../../../domain/statements/statements.types";
import { toNullableNumber } from "../../../../lib/numbers";
import { newId } from "../../../../lib/newId";
import type { AccountDraft } from "./AccountForm.types";

export function initialDraft(initial: Account | null): AccountDraft {
  if (!initial) return { bank: "", label: "", currency: "EUR", scope: "perso", kind: "courant", openingAmount: "", openingDate: "" };
  return {
    bank: initial.bank, label: initial.label, currency: initial.currency, scope: initial.scope, kind: initial.kind,
    openingAmount: initial.openingBalance ? String(initial.openingBalance.amount) : "",
    openingDate: initial.openingBalance?.date ?? "",
  };
}

export function draftToAccount(draft: AccountDraft, id: string = newId()): Account | { error: string } {
  if (!draft.bank.trim()) return { error: "Indique la banque." };
  if (!draft.label.trim()) return { error: "Donne un nom au compte." };
  const hasAmount = draft.openingAmount.trim() !== "";
  const hasDate = draft.openingDate !== "";
  if (hasAmount !== hasDate) return { error: "Indique le solde et sa date, ou laisse les deux vides." };
  let openingBalance: Account["openingBalance"] = null;
  if (hasAmount) {
    const amount = toNullableNumber(draft.openingAmount);
    if (amount == null) return { error: "Indique un solde valide." };
    openingBalance = { amount, date: draft.openingDate };
  }
  return {
    id, bank: draft.bank.trim(), label: draft.label.trim(), currency: draft.currency,
    scope: draft.scope, kind: draft.kind, openingBalance,
  };
}
