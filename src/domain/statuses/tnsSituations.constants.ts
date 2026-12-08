import type { ActivityType } from "../model.types";

const BASE = {
  "entreprise . catégorie juridique": "'EI'",
  "entreprise . catégorie juridique . EI . auto-entrepreneur": "non",
  "entreprise . imposition": "'IR'",
  dirigeant: "oui",
};

export const TNS_SITUATIONS: Record<ActivityType, Record<string, string>> = {
  bnc_ssi: {
    ...BASE,
    "entreprise . activité . nature": "'libérale'",
    "entreprise . activité . nature . libérale . réglementée": "non",
  },
  bnc_cipav: {
    ...BASE,
    "entreprise . activité . nature": "'libérale'",
    "entreprise . activité . nature . libérale . réglementée": "oui",
  },
  bic_services: { ...BASE, "entreprise . activité . nature": "'artisanale'" },
  bic_vente: { ...BASE, "entreprise . activité . nature": "'commerciale'" },
};
