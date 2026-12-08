import { BASCULE_FR } from "../../../i18n/bascule";

export const NAV_ITEMS = [
  { to: "/bascule/calendrier", label: BASCULE_FR.sections.calendrier },
  { to: "/bascule/simulateur", label: BASCULE_FR.sections.simulateur },
  { to: "/bascule/activites", label: BASCULE_FR.sections.activites },
  { to: "/bascule/dossier", label: BASCULE_FR.sections.dossier },
] as const;
