import { normalizeLabel } from "../statements/normalizeLabel";

const tokens = (text: string): Set<string> => new Set(text.split(" ").filter((t) => t.length >= 3));

export function labelSimilarity(a: string, b: string): number {
  const x = normalizeLabel(a);
  const y = normalizeLabel(b);
  if (x === "" || y === "") return 0;
  if (x.includes(y) || y.includes(x)) return 1;
  const tx = tokens(x);
  const ty = tokens(y);
  const shared = [...tx].filter((t) => ty.has(t)).length;
  const union = new Set([...tx, ...ty]).size;
  return union === 0 ? 0 : shared / union;
}
