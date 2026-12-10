import { describe, expect, it } from "vitest";
import { parseEcbXml } from "./ecb";

const DAILY = `<?xml version="1.0" encoding="UTF-8"?>
<gesmes:Envelope xmlns:gesmes="http://www.gesmes.org/xml/2002-08-01" xmlns="http://www.ecb.int/vocabulary/2002-08-01/eurofxref">
<gesmes:subject>Reference rates</gesmes:subject>
<Cube>
<Cube time='2026-11-06'>
<Cube currency='USD' rate='1.1500'/>
<Cube currency='JPY' rate='170.10'/>
<Cube currency='GBP' rate='0.8700'/>
</Cube>
</Cube>
</gesmes:Envelope>`;

const HIST = `<Cube><Cube time="2026-11-06"><Cube currency="USD" rate="1.15"/></Cube><Cube time="2026-11-05"><Cube currency="USD" rate="1.14"/><Cube currency="CHF" rate="0.93"/></Cube></Cube>`;

describe("parseEcbXml", () => {
  it("reads the daily file", () => {
    expect(parseEcbXml(DAILY)).toEqual([
      { date: "2026-11-06", currency: "USD", perEur: 1.15 },
      { date: "2026-11-06", currency: "JPY", perEur: 170.1 },
      { date: "2026-11-06", currency: "GBP", perEur: 0.87 },
    ]);
  });
  it("reads several days with double quotes", () => {
    const rates = parseEcbXml(HIST);
    expect(rates).toHaveLength(3);
    expect(rates[2]).toEqual({ date: "2026-11-05", currency: "CHF", perEur: 0.93 });
  });
  it("returns nothing for garbage", () => {
    expect(parseEcbXml("<html></html>")).toEqual([]);
  });
});
