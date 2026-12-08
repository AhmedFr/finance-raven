export interface ZipFile {
  name: string;
  data: Uint8Array | string;
}

const LOCAL_SIGNATURE = 0x04034b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const END_SIGNATURE = 0x06054b50;
const VERSION_NEEDED = 20;
const UTF8_FLAG = 0x0800;
const DOS_DATE_1980_01_01 = 0x0021;
const LOCAL_HEADER_SIZE = 30;
const CENTRAL_HEADER_SIZE = 46;
const END_RECORD_SIZE = 22;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

interface Prepared {
  name: Uint8Array;
  data: Uint8Array;
  crc: number;
  offset: number;
}

export function createZip(files: ZipFile[]): Uint8Array {
  const encoder = new TextEncoder();
  const prepared: Prepared[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    prepared.push({ name, data, crc: crc32(data), offset });
    offset += LOCAL_HEADER_SIZE + name.length + data.length;
  }
  const centralSize = prepared.reduce((sum, p) => sum + CENTRAL_HEADER_SIZE + p.name.length, 0);
  const out = new Uint8Array(offset + centralSize + END_RECORD_SIZE);
  const view = new DataView(out.buffer);
  let pos = 0;
  for (const p of prepared) {
    view.setUint32(pos, LOCAL_SIGNATURE, true);
    view.setUint16(pos + 4, VERSION_NEEDED, true);
    view.setUint16(pos + 6, UTF8_FLAG, true);
    view.setUint16(pos + 8, 0, true);
    view.setUint16(pos + 10, 0, true);
    view.setUint16(pos + 12, DOS_DATE_1980_01_01, true);
    view.setUint32(pos + 14, p.crc, true);
    view.setUint32(pos + 18, p.data.length, true);
    view.setUint32(pos + 22, p.data.length, true);
    view.setUint16(pos + 26, p.name.length, true);
    view.setUint16(pos + 28, 0, true);
    out.set(p.name, pos + LOCAL_HEADER_SIZE);
    out.set(p.data, pos + LOCAL_HEADER_SIZE + p.name.length);
    pos += LOCAL_HEADER_SIZE + p.name.length + p.data.length;
  }
  for (const p of prepared) {
    view.setUint32(pos, CENTRAL_SIGNATURE, true);
    view.setUint16(pos + 4, VERSION_NEEDED, true);
    view.setUint16(pos + 6, VERSION_NEEDED, true);
    view.setUint16(pos + 8, UTF8_FLAG, true);
    view.setUint16(pos + 10, 0, true);
    view.setUint16(pos + 12, 0, true);
    view.setUint16(pos + 14, DOS_DATE_1980_01_01, true);
    view.setUint32(pos + 16, p.crc, true);
    view.setUint32(pos + 20, p.data.length, true);
    view.setUint32(pos + 24, p.data.length, true);
    view.setUint16(pos + 28, p.name.length, true);
    view.setUint32(pos + 42, p.offset, true);
    out.set(p.name, pos + CENTRAL_HEADER_SIZE);
    pos += CENTRAL_HEADER_SIZE + p.name.length;
  }
  view.setUint32(pos, END_SIGNATURE, true);
  view.setUint16(pos + 8, prepared.length, true);
  view.setUint16(pos + 10, prepared.length, true);
  view.setUint32(pos + 12, centralSize, true);
  view.setUint32(pos + 16, offset, true);
  return out;
}
