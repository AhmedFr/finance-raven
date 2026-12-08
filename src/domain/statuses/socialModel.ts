import Engine from "publicodes";
import type { SasuContributions, SocialModel } from "./social.types";
import { LAST_RULES_YEAR } from "./statuses.constants";
import { TNS_SITUATIONS } from "./tnsSituations.constants";

type Rules = ConstructorParameters<typeof Engine>[0];

const silent = { log: () => undefined, warn: () => undefined, error: () => undefined };

const SASU_SITUATION = {
  "entreprise . catégorie juridique": "'SAS'",
  "entreprise . catégorie juridique . SAS . unipersonnelle": "oui",
  "entreprise . imposition": "'IS'",
  dirigeant: "oui",
};

const numeric = (value: unknown): number => (typeof value === "number" ? value : 0);

export const createEngine = (rules: Rules): Engine => new Engine(rules, { logger: silent });

export function createSocialModel(engine: Engine, year: number): SocialModel {
  const date = `31/12/${Math.min(year, LAST_RULES_YEAR)}`;
  const tnsCache = new Map<string, number>();
  const sasuCache = new Map<number, SasuContributions>();

  return {
    tnsCotisations(total, activity) {
      const amount = Math.round(total);
      const key = `${activity}:${amount}`;
      const hit = tnsCache.get(key);
      if (hit !== undefined) return hit;
      engine.setSituation({ ...TNS_SITUATIONS[activity], date, "dirigeant . rémunération . totale": `${amount} €/an` });
      const value = numeric(engine.evaluate("dirigeant . indépendant . cotisations et contributions").nodeValue);
      tnsCache.set(key, value);
      return value;
    },
    sasuContributions(gross) {
      const key = Math.round(gross);
      const hit = sasuCache.get(key);
      if (hit) return hit;
      engine.setSituation({ ...SASU_SITUATION, date, "salarié . contrat . salaire brut": `${key / 12} €/mois` });
      const at = (name: string) => numeric(engine.evaluate(name).nodeValue) * 12;
      const value = {
        employer: at("salarié . cotisations . employeur"),
        employee: at("salarié . cotisations . salarié"),
        netBeforeTax: at("salarié . rémunération . net . à payer avant impôt"),
        netTaxable: at("salarié . rémunération . net . imposable"),
      };
      sasuCache.set(key, value);
      return value;
    },
  };
}
