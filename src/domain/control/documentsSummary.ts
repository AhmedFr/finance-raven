import type { Statement } from "../statements/statements.types";
import type { DocumentsSummary } from "./control.types";

export function documentsSummary(statements: Statement[]): DocumentsSummary {
  const missing = statements.filter((s) => !s.hasFile);
  return { total: statements.length, withFile: statements.length - missing.length, missing };
}
