export const SHEET_TEXTS = {
  receipt: { title: "Répartir cet encaissement", validate: "Valider la répartition", done: "Répartition enregistrée" },
  tax_payment: { title: "Sortie de la réserve fiscale", validate: "Valider la sortie", done: "Sortie enregistrée" },
} as const;

export const INVALID_AMOUNTS = "Indique des montants valides.";
export const EMPTY_AMOUNTS = "Indique au moins un montant.";
