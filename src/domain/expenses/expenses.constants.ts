import type { ExpenseCategory } from "./expenses.types";

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  { id: "logiciels-services", label: "Logiciels et services" },
  { id: "materiel", label: "Matériel" },
  { id: "telephone-internet", label: "Téléphone et internet" },
  { id: "formation", label: "Formation" },
  { id: "transport", label: "Transport" },
  { id: "maison", label: "Maison" },
  { id: "loisirs", label: "Loisirs" },
  { id: "sante", label: "Santé" },
  { id: "autre", label: "Autre" },
];

export const DEFAULT_CATEGORY_ID = "autre";
