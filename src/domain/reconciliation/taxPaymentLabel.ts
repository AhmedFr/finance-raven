import { fromMonthIndex } from "../dates/dates";
import { MONTHS_SHORT } from "../format/format";

const monthLabel = (index: number) => {
  const { y, m } = fromMonthIndex(index);
  return `${MONTHS_SHORT[m - 1]} ${y}`;
};

function urssafPeriodLabel(key: string): string {
  const match = /^[mt](\d+)-(\d+)$/.exec(key);
  if (!match) return key;
  const start = Number(match[1]);
  const end = Number(match[2]);
  return start === end ? monthLabel(start) : `${monthLabel(start)} à ${monthLabel(end)}`;
}

export function taxPaymentLabel(ref: string): string {
  const sep = ref.indexOf(":");
  const kind = ref.slice(0, sep);
  const key = ref.slice(sep + 1);
  if (kind === "urssaf") return `Paiement URSSAF, période ${urssafPeriodLabel(key)}`;
  if (kind === "ir") return `Impôt sur le revenu ${key}`;
  if (kind === "cfe") return `CFE ${key}`;
  return ref;
}
