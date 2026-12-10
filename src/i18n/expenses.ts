import type { ExpenseScope, PricePeriod, ScopeFilter } from "../domain/expenses/expenses.types";

export const EXPENSES_FR = {
  tab: "Dépenses",
  paidThisMonth: "Payé ce mois-ci",
  linked: "Rapproché",
  manageCategories: "Gérer les catégories",
  scopes: { pro: "Pro", perso: "Perso" } satisfies Record<ExpenseScope, string>,
  filters: { tout: "Tout", pro: "Pro", perso: "Perso" } satisfies Record<ScopeFilter, string>,
  periods: { mensuel: "Par mois", annuel: "Par an" } satisfies Record<PricePeriod, string>,
  periodSuffix: { mensuel: "/ mois", annuel: "/ an" } satisfies Record<PricePeriod, string>,
};

export const SCOPES: ExpenseScope[] = ["pro", "perso"];
export const SCOPE_FILTERS: ScopeFilter[] = ["tout", "pro", "perso"];
export const PERIODS: PricePeriod[] = ["mensuel", "annuel"];
