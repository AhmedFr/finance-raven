import { describe, expect, it } from "vitest";
import { crc32, createZip } from "./zip";

const decoder = new TextDecoder();
const bytes = (text: string) => new TextEncoder().encode(text);

interface Entry { name: string; crc: number; size: number; content: string }

function readZip(zip: Uint8Array): Entry[] {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const end = zip.length - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  const count = view.getUint16(end + 10, true);
  let pos = view.getUint32(end + 16, true);
  const entries: Entry[] = [];
  for (let i = 0; i < count; i++) {
    expect(view.getUint32(pos, true)).toBe(0x02014b50);
    expect(view.getUint16(pos + 10, true)).toBe(0);
    const crc = view.getUint32(pos + 16, true);
    const size = view.getUint32(pos + 24, true);
    const nameLength = view.getUint16(pos + 28, true);
    const local = view.getUint32(pos + 42, true);
    const name = decoder.decode(zip.slice(pos + 46, pos + 46 + nameLength));
    const dataStart = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    entries.push({ name, crc, size, content: decoder.decode(zip.slice(dataStart, dataStart + size)) });
    pos += 46 + nameLength;
  }
  return entries;
}

describe("crc32", () => {
  it("matches the standard check value", () => {
    expect(crc32(bytes("123456789"))).toBe(0xcbf43926);
  });

  it("is zero for empty input", () => {
    expect(crc32(new Uint8Array())).toBe(0);
  });
});

describe("createZip", () => {
  it("writes a central directory that lists every file with its CRC and size", () => {
    const zip = createZip([
      { name: "situation.csv", data: "a;b\r\n" },
      { name: "ca.csv", data: bytes("123456789") },
    ]);
    const entries = readZip(zip);
    expect(entries.map((e) => e.name)).toEqual(["situation.csv", "ca.csv"]);
    expect(entries[1].crc).toBe(0xcbf43926);
    expect(entries[1].size).toBe(9);
    expect(entries[0].content).toBe("a;b\r\n");
    expect(entries[1].content).toBe("123456789");
  });

  it("keeps accented names and content intact", () => {
    const [entry] = readZip(createZip([{ name: "résultats.csv", data: "é;à" }]));
    expect(entry.name).toBe("résultats.csv");
    expect(entry.content).toBe("é;à");
  });

  it("builds an empty archive with only the end record", () => {
    const zip = createZip([]);
    expect(zip.length).toBe(22);
    expect(readZip(zip)).toEqual([]);
  });
});
