import type { Range } from "./statuses.types";

export function toRange(values: number[]): Range {
  const rounded = values.map((v) => Math.round(v));
  return { low: Math.min(...rounded), mid: rounded[Math.floor(rounded.length / 2)], high: Math.max(...rounded) };
}
