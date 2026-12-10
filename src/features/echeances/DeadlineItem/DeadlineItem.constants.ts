import type { DeadlineKind } from "../../../domain/dashboard";

export const DEADLINE_LINKS: Record<DeadlineKind, string> = {
  urssaf: "/impots",
  ir: "/impots",
  cfe: "/impots",
  bascule: "/bascule/calendrier",
  subscription: "/depenses",
};
