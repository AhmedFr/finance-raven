import type { CsvDelimiter } from "../statements.types";

const CANDIDATES: CsvDelimiter[] = [";", ",", "\t"];

function firstLine(text: string): string {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const line = source.split(/\r\n|\n|\r/).find((candidate) => candidate.trim().length > 0);
  return line ?? "";
}

function countOutsideQuotes(line: string, delimiter: CsvDelimiter): number {
  let quoted = false;
  let count = 0;
  for (const char of line) {
    if (char === '"') quoted = !quoted;
    else if (!quoted && char === delimiter) count += 1;
  }
  return count;
}

export function sniffDelimiter(text: string): CsvDelimiter {
  const line = firstLine(text);
  let best: CsvDelimiter = ";";
  let bestCount = 0;
  for (const candidate of CANDIDATES) {
    const count = countOutsideQuotes(line, candidate);
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  return best;
}
