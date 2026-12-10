import type { StatementsData } from "../domain/statements/statements.types";

export interface ImportKeeps {
  budget: boolean;
  patrimoine: boolean;
  guide: boolean;
}

export const KEEP_NOTHING: ImportKeeps = { budget: false, patrimoine: false, guide: false };

interface ParsedShape {
  hasBudget: boolean;
  hasPatrimoine: boolean;
  hasGuide: boolean;
  statements: StatementsData | null;
}

export function importKeeps({ hasBudget, hasPatrimoine, hasGuide, statements }: ParsedShape): ImportKeeps {
  return { budget: !hasBudget && statements === null, patrimoine: !hasPatrimoine, guide: !hasGuide };
}
