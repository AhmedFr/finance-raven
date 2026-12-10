import type { EcbRate } from "./rates.types";

const DAY_BLOCK = /<Cube\s+time=["'](\d{4}-\d{2}-\d{2})["']\s*>([\s\S]*?)<\/Cube>/g;
const RATE_NODE = /<Cube\s+currency=["']([A-Za-z]{3})["']\s+rate=["']([0-9.]+)["']\s*\/?>/g;

export function parseEcbXml(xml: string): EcbRate[] {
  const rates: EcbRate[] = [];
  for (const day of xml.matchAll(DAY_BLOCK)) {
    for (const node of day[2].matchAll(RATE_NODE)) {
      const perEur = Number(node[2]);
      if (Number.isFinite(perEur) && perEur > 0) rates.push({ date: day[1], currency: node[1].toUpperCase(), perEur });
    }
  }
  return rates;
}
