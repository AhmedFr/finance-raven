import type { DateFormat } from "../statements.types";

type Order = "dmy" | "ymd" | "mdy";

interface FormatSpec {
  pattern: RegExp;
  order: Order;
}

const FORMATS: Record<DateFormat, FormatSpec> = {
  "DD/MM/YYYY": { pattern: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, order: "dmy" },
  "DD-MM-YYYY": { pattern: /^(\d{1,2})-(\d{1,2})-(\d{4})$/, order: "dmy" },
  "DD.MM.YYYY": { pattern: /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/, order: "dmy" },
  "YYYY-MM-DD": { pattern: /^(\d{4})-(\d{1,2})-(\d{1,2})$/, order: "ymd" },
  "MM/DD/YYYY": { pattern: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, order: "mdy" },
};

const AUTO_FORMATS: DateFormat[] = ["YYYY-MM-DD", "DD/MM/YYYY", "DD-MM-YYYY", "DD.MM.YYYY"];

function datePart(text: string): string {
  return text.trim().split(/[T\s]/)[0] ?? "";
}

function toIso(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!valid) return null;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${String(year).padStart(4, "0")}-${pad(month)}-${pad(day)}`;
}

export function parseDate(text: string, format: DateFormat): string | null {
  const spec = FORMATS[format];
  const match = spec.pattern.exec(datePart(text));
  if (!match) return null;
  const [a, b, c] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (spec.order === "ymd") return toIso(a, b, c);
  if (spec.order === "dmy") return toIso(c, b, a);
  return toIso(c, a, b);
}

export function parseDateAny(text: string): string | null {
  for (const format of AUTO_FORMATS) {
    const iso = parseDate(text, format);
    if (iso) return iso;
  }
  return null;
}
