import { toCsv } from "../../lib/csv";
import type { CsvCell } from "../../lib/csv";
import { yearOf } from "../dates/dates";
import { BASCULE_FR } from "../../i18n/bascule";
import { proExpenseRows } from "./proExpenseRows";
import { CSV_FILENAMES, CSV_HEADERS, CSV_KIND_LABELS, MICRO_TAX_LABELS } from "./dossier.constants";
import type { DossierCsv, DossierCsvInput } from "./dossier.types";
import { buildSituation } from "./situation";

export function buildDossierCsvs(input: DossierCsvInput): DossierCsv[] {
  const { today, profile, activities, entries, caRows, charges, expenses, categories, years, questions, goals, simulation } = input;
  const year = yearOf(today);
  const situation: CsvCell[][] = [
    [...CSV_HEADERS.situation],
    ...buildSituation(profile, activities, year, entries).map((l): CsvCell[] => [l.label, l.value]),
    ["Objectifs perso", goals],
  ];
  const ca: CsvCell[][] = [
    [...CSV_HEADERS.ca],
    ...caRows.map((r): CsvCell[] => [r.year, r.sourceName, r.currency, CSV_KIND_LABELS[r.kind], r.amount, r.eur]),
  ];
  const chargeRows: CsvCell[][] = [
    [...CSV_HEADERS.charges],
    ...[...charges].sort((a, b) => a.year - b.year).map((c): CsvCell[] => [c.year, c.label, c.amount]),
  ];
  const proExpenseCsv: CsvCell[][] = [[...CSV_HEADERS.proExpenses], ...proExpenseRows(expenses, years, year, profile.fxToEur, categories)];
  const simulator: CsvCell[][] = [[...CSV_HEADERS.simulator]];
  const assumptions: CsvCell[][] = [[...CSV_HEADERS.assumptions]];
  for (const r of simulation?.results ?? []) {
    const option = BASCULE_FR.options[r.option];
    simulator.push([
      simulation?.input.year ?? null, option, r.available ? "Oui" : "Non", r.netInPocket.low, r.netInPocket.mid, r.netInPocket.high,
      r.leftInCompany.mid, r.remuneration, r.dividends, r.cotisations, r.incomeTax, r.corporateTax, r.dividendTax, r.fixedCosts,
      r.retirementQuarters, r.warnings.join(" | "),
      r.option === "micro" && simulation ? MICRO_TAX_LABELS[simulation.input.microTax] : null,
    ]);
    for (const a of r.assumptions) assumptions.push([option, a.label, a.verified ? "Oui" : "Non", a.sourceUrl]);
  }
  const questionRows: CsvCell[][] = [[...CSV_HEADERS.questions], ...questions.map((q): CsvCell[] => [q.text, q.answer])];
  return [
    { filename: CSV_FILENAMES.situation, content: toCsv(situation) },
    { filename: CSV_FILENAMES.ca, content: toCsv(ca) },
    { filename: CSV_FILENAMES.charges, content: toCsv(chargeRows) },
    { filename: CSV_FILENAMES.proExpenses, content: toCsv(proExpenseCsv) },
    { filename: CSV_FILENAMES.simulator, content: toCsv(simulator) },
    { filename: CSV_FILENAMES.assumptions, content: toCsv(assumptions) },
    { filename: CSV_FILENAMES.questions, content: toCsv(questionRows) },
  ];
}
