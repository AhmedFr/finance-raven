import type { AccountKind, AccountScope } from "../../../../domain/statements/statements.types";

export const SCOPE_LABELS: Record<AccountScope, string> = { pro: "Pro", perso: "Perso" };
export const KIND_LABELS: Record<AccountKind, string> = { courant: "Courant", epargne: "Épargne", investissement: "Investissement" };
export const SCOPES = Object.keys(SCOPE_LABELS) as AccountScope[];
export const KINDS = Object.keys(KIND_LABELS) as AccountKind[];
