import type { PdfTextItem } from "../pdf";

export interface PdfLine {
  y: number;
  items: PdfTextItem[];
}

export interface LclColumns {
  labelMinX: number;
  valeurMinX: number;
  debitMinX: number;
  debitCreditSplitX: number;
  creditMaxRightX: number;
}

export interface LclPeriod {
  startIso: string;
  endIso: string;
  startYear: number;
  startMonth: number;
  endYear: number;
  endMonth: number;
}

export interface LclAmounts {
  debit: number | null;
  credit: number | null;
}

const Y_TOLERANCE = 2.5;
const PERIOD_PATTERN = /du\s+(\d{2})[./](\d{2})[./](\d{4})\s+au\s+(\d{2})[./](\d{2})[./](\d{4})/i;
const DAY_MONTH_PATTERN = /^(\d{2})[./](\d{2})$/;
const SHORT_DATE_PATTERN = /^(\d{2})[./](\d{2})[./](\d{2,4})$/;
const FRENCH_AMOUNT_PATTERN = /^(\d{1,3}(?:[\s\u00a0\u202f]\d{3})*|\d+),(\d{2})$/;

export function foldUpper(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

export function groupPdfLines(items: PdfTextItem[]): PdfLine[] {
  const lines: PdfLine[] = [];
  for (const item of items) {
    if (item.text.trim() === "") continue;
    let line = lines.find((candidate) => Math.abs(candidate.y - item.y) <= Y_TOLERANCE);
    if (!line) {
      line = { y: item.y, items: [] };
      lines.push(line);
    }
    line.items.push(item);
  }
  lines.sort((a, b) => b.y - a.y);
  for (const line of lines) line.items.sort((a, b) => a.x - b.x);
  return lines;
}

export function lineText(items: PdfTextItem[]): string {
  return items.map((item) => item.text.trim()).filter(Boolean).join(" ");
}

export function detectLclColumns(line: PdfLine): LclColumns | null {
  const find = (word: string) => line.items.find((item) => foldUpper(item.text) === word);
  const date = find("DATE");
  const libelle = find("LIBELLE");
  const valeur = find("VALEUR");
  const debit = find("DEBIT");
  const credit = find("CREDIT");
  if (!date || !libelle || !valeur || !debit || !credit) return null;
  if (!(date.x < libelle.x && libelle.x < valeur.x && valeur.x < debit.x && debit.x < credit.x)) return null;
  return {
    labelMinX: date.x + Math.max(date.width + 3, 28),
    valeurMinX: valeur.x - 10,
    debitMinX: valeur.x + Math.max(valeur.width, 35) + 10,
    debitCreditSplitX: (debit.x + debit.width + credit.x + credit.width) / 2,
    creditMaxRightX: credit.x + credit.width + 30,
  };
}

function validIso(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseLclPeriod(lines: PdfLine[]): LclPeriod | null {
  for (const line of lines) {
    const match = PERIOD_PATTERN.exec(lineText(line.items));
    if (!match) continue;
    const startYear = Number(match[3]);
    const startMonth = Number(match[2]);
    const startDay = Number(match[1]);
    const endYear = Number(match[6]);
    const endMonth = Number(match[5]);
    const endDay = Number(match[4]);
    const startIso = validIso(startYear, startMonth, startDay);
    const endIso = validIso(endYear, endMonth, endDay);
    if (!startIso || !endIso) continue;
    return { startIso, endIso, startYear, startMonth, endYear, endMonth };
  }
  return null;
}

export function resolveOperationDate(dayMonth: string, period: LclPeriod | null, valeurText: string): string | null {
  const match = DAY_MONTH_PATTERN.exec(dayMonth.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  let year: number | null = null;
  if (period) {
    if (period.startYear === period.endYear) {
      if (period.startMonth === 1 && month === 12) year = period.startYear - 1;
      else if (period.endMonth === 12 && month === 1) year = period.endYear + 1;
      else year = period.startYear;
    } else {
      year = month >= period.startMonth ? period.startYear : period.endYear;
    }
  } else {
    const valMatch = SHORT_DATE_PATTERN.exec(valeurText.trim());
    if (valMatch) {
      const rawYear = Number(valMatch[3]);
      year = valMatch[3].length === 2 ? (rawYear < 70 ? 2000 + rawYear : 1900 + rawYear) : rawYear;
    }
  }
  return year === null ? null : validIso(year, month, day);
}

export function parseFrenchAmount(text: string): number | null {
  const cleaned = text.trim();
  const match = FRENCH_AMOUNT_PATTERN.exec(cleaned);
  if (!match) return null;
  const whole = match[1].replace(/[\s\u00a0\u202f]/g, "");
  const value = Number(`${whole}.${match[2]}`);
  return Number.isFinite(value) ? value : null;
}

export function extractLclAmounts(items: PdfTextItem[], cols: LclColumns): LclAmounts {
  const debitTokens: string[] = [];
  const creditTokens: string[] = [];
  for (const item of items) {
    const right = item.x + item.width;
    if (item.x < cols.debitMinX || right > cols.creditMaxRightX) continue;
    const text = item.text.trim();
    if (text === "" || text === "." || text === "-") continue;
    if (right < cols.debitCreditSplitX) debitTokens.push(text);
    else creditTokens.push(text);
  }
  return {
    debit: debitTokens.length > 0 ? parseFrenchAmount(debitTokens.join(" ")) : null,
    credit: creditTokens.length > 0 ? parseFrenchAmount(creditTokens.join(" ")) : null,
  };
}
