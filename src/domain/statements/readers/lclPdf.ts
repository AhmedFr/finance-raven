import type { PdfPage } from "../pdf";
import type { EndBalance, ParsedRow, ReadResult } from "../statements.types";
import { cleanLabel } from "../text";
import { emptyDraft } from "./collect";
import { finalize } from "./finalize";
import {
  detectLclColumns,
  extractLclAmounts,
  foldUpper,
  groupPdfLines,
  lineText,
  parseLclPeriod,
  resolveOperationDate,
  type LclColumns,
  type LclPeriod,
  type PdfLine,
} from "./lclPdfLines";

const BANK_MARKERS = ["CREDIT LYONNAIS", "CRLYFRPP", "WWW.LCL.FR", "LCL MES COMPTES"];
const IGNORED_DETAIL_PREFIXES = ["REF.CLIENT:", "NATURE DU PAIEMENT:", "ID.CREANCIER:", "REF.MANDAT:"];
const FOOTER_PATTERNS = [/^PAGE\s+\d+\s*\/\s*\d+$/i, /CREDIT\s+LYONNAIS\s*-?\s*SA/i];
const MAX_LABEL_LENGTH = 500;
const BALANCE_MISMATCH_WARNING =
  "Écart entre les opérations lues et le solde final du relevé : vérifie les lignes avant d'importer.";

interface PendingTx {
  date: string;
  amount: number;
  main: string;
  details: string[];
}

function isFooterLine(folded: string): boolean {
  return FOOTER_PATTERNS.some((pattern) => pattern.test(folded));
}

function formatDetailLine(text: string): string | null {
  const cleaned = cleanLabel(text);
  if (!cleaned) return null;
  const upper = foldUpper(cleaned);
  if (IGNORED_DETAIL_PREFIXES.some((prefix) => upper.startsWith(prefix))) return null;
  if (upper.startsWith("LIBELLE:")) {
    const inner = cleanLabel(cleaned.slice(cleaned.indexOf(":") + 1));
    return inner || null;
  }
  return cleaned;
}

function toParsedRow(tx: PendingTx): ParsedRow {
  const parts = [tx.main, ...tx.details].filter(Boolean);
  const joined = cleanLabel(parts.join(" - ")).slice(0, MAX_LABEL_LENGTH);
  return {
    date: tx.date,
    amount: Math.round(tx.amount * 100) / 100,
    currency: "EUR",
    rawLabel: joined || tx.main,
    counterparty: null,
    balanceAfter: null,
  };
}

function signedBalance(debit: number | null, credit: number | null): number | null {
  if (credit !== null) return credit;
  if (debit !== null) return -debit;
  return null;
}

export function isLclPdfPages(pages: PdfPage[]): boolean {
  let hasTitle = false;
  let hasBank = false;
  let hasTable = false;
  for (const page of pages) {
    const lines = groupPdfLines(page.items);
    for (const line of lines) {
      const folded = foldUpper(lineText(line.items));
      if (folded.includes("RELEVE DE COMPTE")) hasTitle = true;
      if (BANK_MARKERS.some((marker) => folded.includes(marker))) hasBank = true;
      if (detectLclColumns(line)) hasTable = true;
    }
  }
  return hasTitle && hasBank && hasTable;
}

function parseTablePage(
  lines: PdfLine[],
  period: LclPeriod | null,
  state: {
    columns: LclColumns | null;
    inTable: boolean;
    done: boolean;
    openingBalance: number | null;
    closingBalance: EndBalance | null;
    current: PendingTx | null;
    rows: ParsedRow[];
  },
): void {
  const flush = () => {
    if (!state.current) return;
    state.rows.push(toParsedRow(state.current));
    state.current = null;
  };

  for (const line of lines) {
    if (state.done) break;
    const headerCols = detectLclColumns(line);
    if (headerCols) {
      state.columns = headerCols;
      state.inTable = true;
      continue;
    }
    if (!state.inTable || !state.columns) continue;

    const fullFolded = foldUpper(lineText(line.items));
    if (isFooterLine(fullFolded)) {
      state.inTable = false;
      continue;
    }

    const cols = state.columns;
    const dateItems = line.items.filter((item) => item.x < cols.labelMinX);
    const labelItems = line.items.filter((item) => item.x >= cols.labelMinX && item.x < cols.valeurMinX);
    const valeurItems = line.items.filter((item) => item.x >= cols.valeurMinX && item.x < cols.debitMinX);
    const amounts = extractLclAmounts(line.items, cols);
    const dateText = lineText(dateItems);
    const labelRaw = lineText(labelItems);
    const labelFolded = foldUpper(labelRaw);
    const valeurText = lineText(valeurItems);

    if (labelFolded === "ANCIEN SOLDE") {
      flush();
      state.openingBalance = signedBalance(amounts.debit, amounts.credit);
      continue;
    }
    if (labelFolded.startsWith("SOLDE INTERMEDIAIRE")) {
      flush();
      continue;
    }
    if (labelFolded === "TOTAUX") {
      flush();
      continue;
    }
    if (labelFolded === "SOLDE EN EUROS" || labelFolded === "NOUVEAU SOLDE") {
      flush();
      const amount = signedBalance(amounts.debit, amounts.credit);
      const date = resolveOperationDate(dateText, period, valeurText) ?? period?.endIso ?? null;
      if (amount !== null && date !== null) state.closingBalance = { date, amount };
      state.done = true;
      state.inTable = false;
      break;
    }

    const txAmount = amounts.credit !== null ? amounts.credit : amounts.debit !== null ? -amounts.debit : null;
    const opDate = dateText ? resolveOperationDate(dateText, period, valeurText) : null;
    if (opDate && txAmount !== null) {
      flush();
      state.current = {
        date: opDate,
        amount: txAmount,
        main: cleanLabel(labelRaw) || "Opération LCL",
        details: [],
      };
      continue;
    }

    if (state.current && !dateText && txAmount === null && labelRaw) {
      const detail = formatDetailLine(labelRaw);
      if (detail) state.current.details.push(detail);
    }
  }
}

export function readLclPdf(pages: PdfPage[]): ReadResult {
  if (!isLclPdfPages(pages)) {
    return {
      ok: false,
      reason: "unreadable",
      message: "Format PDF non pris en charge (seuls les relevés mensuels LCL sont reconnus en PDF).",
      headers: [],
      sample: [],
    };
  }

  const pageLines = pages.map((page) => groupPdfLines(page.items));
  const period = pageLines.reduce<LclPeriod | null>((found, lines) => found ?? parseLclPeriod(lines), null);

  const state = {
    columns: null as LclColumns | null,
    inTable: false,
    done: false,
    openingBalance: null as number | null,
    closingBalance: null as EndBalance | null,
    current: null as PendingTx | null,
    rows: [] as ParsedRow[],
  };

  for (const lines of pageLines) {
    if (state.done) break;
    parseTablePage(lines, period, state);
  }
  if (state.current) {
    state.rows.push(toParsedRow(state.current));
    state.current = null;
  }

  const draft = emptyDraft();
  draft.rows = state.rows;
  draft.periodStart = period?.startIso ?? null;
  draft.periodEnd = period?.endIso ?? null;
  draft.endBalances = state.closingBalance ? { EUR: state.closingBalance } : {};

  if (state.openingBalance !== null && state.closingBalance !== null && state.rows.length > 0) {
    const deltaCents = state.rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
    const expectedCents = Math.round(state.openingBalance * 100) + deltaCents;
    const actualCents = Math.round(state.closingBalance.amount * 100);
    if (Math.abs(expectedCents - actualCents) > 1) draft.warnings.push(BALANCE_MISMATCH_WARNING);
  }

  return finalize("lcl-pdf", "LCL", draft);
}
