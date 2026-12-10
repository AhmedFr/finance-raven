import type { StatementsData } from "../domain/statements/statements.types";

export interface ImportKeeps {
  budget: boolean;
  patrimoine: boolean;
}

export const KEEP_NOTHING: ImportKeeps = { budget: false, patrimoine: false };

interface ParsedShape {
  hasBudget: boolean;
  hasPatrimoine: boolean;
  statements: StatementsData | null;
}

export function importKeeps({ hasBudget, hasPatrimoine, statements }: ParsedShape): ImportKeeps {
  return { budget: !hasBudget && statements === null, patrimoine: !hasPatrimoine };
}
