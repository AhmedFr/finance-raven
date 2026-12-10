import type { TextEncodingId } from "../statements.types";
import { decodeWindows1252 } from "./windows1252";

export interface DecodedText {
  text: string;
  encoding: TextEncodingId;
}

function hasUtf8Bom(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
}

function decodeUtf16(bytes: Uint8Array, label: "utf-16le" | "utf-16be"): string {
  return new TextDecoder(label).decode(bytes.subarray(2));
}

export function decodeWithEncoding(bytes: Uint8Array, encoding?: TextEncodingId): DecodedText {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: decodeUtf16(bytes, "utf-16le"), encoding: "utf-8" };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: decodeUtf16(bytes, "utf-16be"), encoding: "utf-8" };
  }
  const body = hasUtf8Bom(bytes) ? bytes.subarray(3) : bytes;
  if (encoding === "windows-1252") {
    return { text: decodeWindows1252(body), encoding };
  }
  if (encoding === "utf-8") {
    return { text: new TextDecoder("utf-8").decode(body), encoding };
  }
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(body), encoding: "utf-8" };
  } catch {
    return { text: decodeWindows1252(body), encoding: "windows-1252" };
  }
}

export function decodeBytes(bytes: Uint8Array, encoding?: TextEncodingId): string {
  return decodeWithEncoding(bytes, encoding).text;
}
