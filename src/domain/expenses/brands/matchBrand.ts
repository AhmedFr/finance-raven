import { BRAND_CATALOG } from "./brandCatalog";
import type { BrandIdentity } from "./brands.types";

const FALLBACK_PALETTE: ReadonlyArray<readonly [string, string]> = [
  ["#2D3748", "#FFFFFF"],
  ["#2C5282", "#FFFFFF"],
  ["#285E61", "#FFFFFF"],
  ["#553C9A", "#FFFFFF"],
  ["#744210", "#FFFFFF"],
  ["#702459", "#FFFFFF"],
  ["#276749", "#FFFFFF"],
  ["#4A5568", "#FFFFFF"],
];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function initialsOf(label: string): string {
  const words = label
    .trim()
    .split(/[\s\-_/]+/)
    .filter((word) => /[A-Za-z0-9À-ÿ]/.test(word));
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function matchBrand(label: string): BrandIdentity {
  const norm = normalize(label);
  for (const spec of BRAND_CATALOG) {
    if (spec.keywords.some((keyword) => norm.includes(keyword))) {
      return {
        id: spec.id,
        name: spec.name,
        bg: spec.bg,
        fg: spec.fg,
        path: spec.path ?? null,
        short: spec.short,
        matched: true,
      };
    }
  }
  const [bg, fg] = FALLBACK_PALETTE[hashString(norm || "x") % FALLBACK_PALETTE.length];
  return {
    id: "custom",
    name: label.trim() || "Abonnement",
    bg,
    fg,
    path: null,
    short: initialsOf(label),
    matched: false,
  };
}
