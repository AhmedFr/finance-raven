export function ecbXml(days: Record<string, Record<string, number>>): string {
  const cubes = Object.entries(days)
    .map(
      ([date, rates]) =>
        `<Cube time="${date}">${Object.entries(rates)
          .map(([currency, rate]) => `<Cube currency="${currency}" rate="${rate}"/>`)
          .join("")}</Cube>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><gesmes:Envelope xmlns:gesmes="http://www.gesmes.org/xml/2002-08-01" xmlns="http://www.ecb.int/vocabulary/2002-08-01/eurofxref"><Cube>${cubes}</Cube></gesmes:Envelope>`;
}

export interface StubFetch {
  fetchImpl: typeof fetch;
  urls: string[];
}

export function stubFetch(handler: (url: string) => Response | Promise<Response>): StubFetch {
  const urls: string[] = [];
  const fetchImpl = (async (input: string | URL | Request) => {
    const url = String(input);
    urls.push(url);
    return handler(url);
  }) as typeof fetch;
  return { fetchImpl, urls };
}
