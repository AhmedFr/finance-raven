import type { PdfPage, PdfTextItem } from "../pdf";
import type { EndBalance, ParsedRow, ReadResult } from "../statements.types";
import { cleanLabel } from "../text";
import { emptyDraft } from "./collect";
import { finalize } from "./finalize";
import { foldUpper, groupPdfLines, lineText } from "./lclPdfLines";
import {
  detectTradeRepublicColumns,
  findDateAnchors,
  parseEuroAmount,
  parseTradeRepublicPeriod,
  parseTradeRepublicSummary,
  type TradeRepublicColumns,
} from "./tradeRepublicPdfLines";

const BANK_MARKERS = ["TRADE REPUBLIC", "TRBKFRPP", "TRBKDEBB", "TRADEREPUBLIC"];
const STOP_SECTION_MARKERS = ["APERCU DU SOLDE", "BALANCE OVERVIEW", "REMARQUES SUR LE RELEVE", "ACCOUNT STATEMENT NOTES"];
const FOOTER_Y_LIMIT = 90;
const MAX_BAND_DISTANCE = 20;
const MAX_LABEL_LENGTH = 500;
const BALANCE_MISMATCH_WARNING =
  "Écart entre les opérations lues et le solde final du relevé : vérifie les lignes avant d'importer.";

export function isTradeRepublicPdfPages(pages: PdfPage[]): boolean {
  let hasBank = false;
  let hasTable = false;
  for (const page of pages) {
    if (detectTradeRepublicColumns(page.items)) hasTable = true;
    const lines = groupPdfLines(page.items);
    for (const line of lines) {
      const folded = foldUpper(lineText(line.items));
      if (BANK_MARKERS.some((marker) => folded.includes(marker))) hasBank = true;
    }
  }
  return hasBank && hasTable;
}

function findStopY(page: PdfPage, headerY: number): number {
  let stopY = FOOTER_Y_LIMIT;
  for (const line of groupPdfLines(page.items)) {
    if (line.y >= headerY) continue;
    const folded = foldUpper(lineText(line.items));
    if (STOP_SECTION_MARKERS.some((marker) => folded.includes(marker))) {
      stopY = Math.max(stopY, line.y + 4);
    }
  }
  return stopY;
}

function parseBandRow(date: string, bandItems: PdfTextItem[], cols: TradeRepublicColumns): ParsedRow | null {
  const typeItems = bandItems
    .filter((it) => it.x >= cols.typeMinX && it.x < cols.descMinX)
    .sort((a, b) => b.y - a.y || a.x - b.x);
  const descItems = bandItems
    .filter((it) => it.x >= cols.descMinX && it.x < cols.inMinX)
    .sort((a, b) => b.y - a.y || a.x - b.x);
  const amountItems = bandItems
    .filter((it) => it.x >= cols.inMinX)
    .map((item) => ({ item, value: parseEuroAmount(item.text) }))
    .filter((entry): entry is { item: PdfTextItem; value: number } => entry.value !== null)
    .sort((a, b) => a.item.x - b.item.x);

  if (amountItems.length === 0) return null;

  const txEntry = amountItems[0];
  const balanceEntry = amountItems.length >= 2 ? amountItems[amountItems.length - 1] : null;
  const isCredit = txEntry.item.x < cols.inOutSplitX;
  const signedAmount = isCredit ? Math.abs(txEntry.value) : -Math.abs(txEntry.value);

  const desc = cleanLabel(descItems.map((it) => it.text).join(" "));
  const typeText = cleanLabel(typeItems.map((it) => it.text).join(" "));
  const rawLabel = (desc || typeText || "Opération Trade Republic").slice(0, MAX_LABEL_LENGTH);

  return {
    date,
    amount: Math.round(signedAmount * 100) / 100,
    currency: "EUR",
    rawLabel,
    counterparty: null,
    balanceAfter: balanceEntry ? Math.round(balanceEntry.value * 100) / 100 : null,
  };
}

function parsePageTransactions(page: PdfPage, cols: TradeRepublicColumns): { rows: ParsedRow[]; reachedEnd: boolean } {
  const stopY = findStopY(page, cols.headerY);
  const reachedEnd = stopY > FOOTER_Y_LIMIT;
  const bodyItems = page.items.filter((it) => it.y < cols.headerY - 6 && it.y > stopY);
  const anchors = findDateAnchors(bodyItems, cols.typeMinX);
  if (anchors.length === 0) return { rows: [], reachedEnd };

  const bands: PdfTextItem[][] = anchors.map(() => []);
  const anchorItems = new Set<PdfTextItem>();
  for (const anchor of anchors) {
    for (const item of anchor.usedItems) anchorItems.add(item);
  }

  for (const item of bodyItems) {
    if (anchorItems.has(item)) continue;
    let bestIndex = -1;
    let bestDist = Infinity;
    for (let i = 0; i < anchors.length; i += 1) {
      const dist = Math.abs(item.y - anchors[i].centerY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIndex = i;
      }
    }
    if (bestIndex !== -1 && bestDist <= MAX_BAND_DISTANCE) {
      bands[bestIndex].push(item);
    }
  }

  const rows: ParsedRow[] = [];
  for (let i = 0; i < anchors.length; i += 1) {
    const row = parseBandRow(anchors[i].date, bands[i], cols);
    if (row) rows.push(row);
  }
  return { rows, reachedEnd };
}

export function readTradeRepublicPdf(pages: PdfPage[]): ReadResult {
  if (!isTradeRepublicPdfPages(pages)) {
    return {
      ok: false,
      reason: "unreadable",
      message: "Format PDF non pris en charge (seuls les relevés LCL et Trade Republic sont reconnus en PDF).",
      headers: [],
      sample: [],
    };
  }

  const pageLines = pages.map((page) => groupPdfLines(page.items));
  const period = pageLines.reduce<{ start: string; end: string } | null>((found, lines) => found ?? parseTradeRepublicPeriod(lines), null);
  const summary = pageLines.reduce(
    (found, lines) => (found.openingBalance !== null || found.closingBalance !== null ? found : parseTradeRepublicSummary(lines)),
    { openingBalance: null as number | null, closingBalance: null as number | null },
  );

  const rows: ParsedRow[] = [];
  for (const page of pages) {
    const cols = detectTradeRepublicColumns(page.items);
    if (!cols) continue;
    const parsed = parsePageTransactions(page, cols);
    rows.push(...parsed.rows);
    if (parsed.reachedEnd) break;
  }

  const draft = emptyDraft();
  draft.rows = rows;
  draft.periodStart = period?.start ?? null;
  draft.periodEnd = period?.end ?? null;

  const lastRow = rows[rows.length - 1];
  const closingAmount = summary.closingBalance ?? lastRow?.balanceAfter ?? null;
  const closingDate = period?.end ?? lastRow?.date ?? null;
  if (closingAmount !== null && closingDate !== null) {
    const endBalance: EndBalance = { date: closingDate, amount: closingAmount };
    draft.endBalances = { EUR: endBalance };
  }

  if (summary.openingBalance !== null && closingAmount !== null && rows.length > 0) {
    const deltaCents = rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
    const expectedCents = Math.round(summary.openingBalance * 100) + deltaCents;
    const actualCents = Math.round(closingAmount * 100);
    if (Math.abs(expectedCents - actualCents) > 1) draft.warnings.push(BALANCE_MISMATCH_WARNING);
  }

  return finalize("trade-republic-pdf", "Trade Republic", draft);
}
