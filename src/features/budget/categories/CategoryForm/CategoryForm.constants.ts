import type { CategoryScope } from "../../../../domain/budget/budget.types";

export const SCOPES: CategoryScope[] = ["perso", "pro"];
export const SCOPE_LABELS: Record<CategoryScope, string> = { perso: "Perso", pro: "Pro" };
