import type { PdfTextItem } from "../pdf";
import { parseAmount } from "../text";
import { foldUpper, groupPdfLines, lineText, type PdfLine } from "./lclPdfLines";

export interface TradeRepublicColumns {
  headerY: number;
  typeMinX: number;
  descMinX: number;
  inMinX: number;
  inOutSplitX: number;
}

export interface TradeRepublicSummary {
  openingBalance: number | null;
  closingBalance: number | null;
}

export interface TradeRepublicAnchor {
  date: string;
  centerY: number;
  usedItems: Set<PdfTextItem>;
}

const MONTHS: Record<string, number> = {
  janv: 1,
  jan: 1,
  janvier: 1,
  january: 1,
  fevr: 2,
  fev: 2,
  fevrier: 2,
  feb: 2,
  february: 2,
  mars: 3,
  mar: 3,
  march: 3,
  avr: 4,
  avril: 4,
  apr: 4,
  april: 4,
  mai: 5,
  may: 5,
  juin: 6,
  jun: 6,
  june: 6,
  juil: 7,
  juill: 7,
  juillet: 7,
  jul: 7,
  july: 7,
  aout: 8,
  aug: 8,
  august: 8,
  sept: 9,
  sep: 9,
  septembre: 9,
  september: 9,
  oct: 10,
  octobre: 10,
  october: 10,
  nov: 11,
  novembre: 11,
  november: 11,
  dec: 12,
  decembre: 12,
  december: 12,
};

const DAY_MONTH_RE = /^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)$/;
const FULL_DATE_RE = /^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)\s+(\d{4})$/;
const PERIOD_RE = /(\d{1,2}\s+[A-Za-zÀ-ÿ.]+\s+\d{4})\s*[-–]\s*(\d{1,2}\s+[A-Za-zÀ-ÿ.]+\s+\d{4})/;
const YEAR_RE = /^(\d{4})$/;
const EURO_AMOUNT_RE = /^-?\d[\d\s\u00a0\u202f.,]*\d\s*€?$|^-?\d\s*€?$/;

function toIsoDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseMonthName(token: string): number | null {
  const key = foldUpper(token).replace(/\./g, "").toLowerCase();
  return MONTHS[key] ?? null;
}

export function parseTradeRepublicDate(text: string): string | null {
  const match = FULL_DATE_RE.exec(text.trim());
  if (!match) return null;
  const month = parseMonthName(match[2]);
  if (!month) return null;
  return toIsoDate(Number(match[3]), month, Number(match[1]));
}

export function parseTradeRepublicPeriod(lines: PdfLine[]): { start: string; end: string } | null {
  for (const line of lines) {
    const match = PERIOD_RE.exec(lineText(line.items));
    if (!match) continue;
    const start = parseTradeRepublicDate(match[1]);
    const end = parseTradeRepublicDate(match[2]);
    if (start && end) return { start, end };
  }
  return null;
}

export function parseEuroAmount(text: string): number | null {
  const trimmed = text.trim();
  if (!EURO_AMOUNT_RE.test(trimmed)) return null;
  const hasComma = trimmed.includes(",");
  const hasDot = trimmed.includes(".");
  const decimal = hasComma && (!hasDot || trimmed.lastIndexOf(",") > trimmed.lastIndexOf(".")) ? "," : ".";
  return parseAmount(trimmed, decimal);
}

export function detectTradeRepublicColumns(items: PdfTextItem[]): TradeRepublicColumns | null {
  const lines = groupPdfLines(items);
  for (const line of lines) {
    const find = (words: string[]) => line.items.find((it) => words.includes(foldUpper(it.text)));
    const date = find(["DATE"]);
    const type = find(["TYPE"]);
    const desc = find(["DESCRIPTION"]);
    const solde = find(["SOLDE", "BALANCE"]);
    if (!date || !type || !desc || !solde) continue;
    if (!(date.x < type.x && type.x < desc.x && desc.x < solde.x)) continue;

    const nearby = items.filter((it) => Math.abs(it.y - line.y) <= 10);
    const inHeader = nearby.find((it) => ["ENTREE", "MONEY IN", "IN"].includes(foldUpper(it.text)));
    const outHeader = nearby.find((it) => ["SORTIE", "MONEY OUT", "OUT"].includes(foldUpper(it.text)));
    if (!inHeader || !outHeader || !(desc.x < inHeader.x && inHeader.x < outHeader.x && outHeader.x < solde.x)) continue;

    return {
      headerY: line.y,
      typeMinX: type.x - 5,
      descMinX: desc.x - 5,
      inMinX: inHeader.x - 5,
      inOutSplitX: (inHeader.x + outHeader.x) / 2,
    };
  }
  return null;
}

export function parseTradeRepublicSummary(lines: PdfLine[]): TradeRepublicSummary {
  for (let i = 0; i < lines.length - 1; i += 1) {
    const headerFolded = foldUpper(lineText(lines[i].items));
    if (!headerFolded.includes("SOLDE DEBUT") && !headerFolded.includes("OPENING BALANCE")) continue;
    for (let j = i + 1; j < Math.min(lines.length, i + 4); j += 1) {
      const amounts = lines[j].items
        .filter((it) => it.text.includes("€") || parseEuroAmount(it.text) !== null)
        .map((it) => parseEuroAmount(it.text))
        .filter((val): val is number => val !== null);
      if (amounts.length >= 2) {
        return { openingBalance: amounts[0], closingBalance: amounts[amounts.length - 1] };
      }
    }
  }
  return { openingBalance: null, closingBalance: null };
}

export function findDateAnchors(bodyItems: PdfTextItem[], typeMinX: number): TradeRepublicAnchor[] {
  const dateItems = bodyItems
    .filter((it) => it.x < typeMinX)
    .sort((a, b) => b.y - a.y || a.x - b.x);

  const anchors: TradeRepublicAnchor[] = [];
  const consumed = new Set<PdfTextItem>();

  for (let i = 0; i < dateItems.length; i += 1) {
    const current = dateItems[i];
    if (consumed.has(current)) continue;
    const text = current.text.trim();
    const full = parseTradeRepublicDate(text);
    if (full) {
      consumed.add(current);
      anchors.push({ date: full, centerY: current.y, usedItems: new Set([current]) });
      continue;
    }
    const dm = DAY_MONTH_RE.exec(text);
    if (!dm) continue;
    const month = parseMonthName(dm[2]);
    if (!month) continue;
    const yearItem = dateItems.find(
      (candidate) =>
        !consumed.has(candidate) &&
        candidate !== current &&
        current.y - candidate.y > 1 &&
        current.y - candidate.y <= 16 &&
        YEAR_RE.test(candidate.text.trim()),
    );
    if (!yearItem) continue;
    const iso = toIsoDate(Number(yearItem.text.trim()), month, Number(dm[1]));
    if (!iso) continue;
    consumed.add(current);
    consumed.add(yearItem);
    anchors.push({ date: iso, centerY: (current.y + yearItem.y) / 2, usedItems: new Set([current, yearItem]) });
  }

  return anchors.sort((a, b) => b.centerY - a.centerY);
}
