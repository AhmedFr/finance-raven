import { createHash } from "node:crypto";
import { MAX_STATEMENT_FILE_BYTES } from "../../../src/instance/api/statementsContract";

export type DecodedFile =
  | { ok: true; bytes: Buffer; sha256: string }
  | { ok: false; reason: "too_large" | "invalid" };

const MAX_BASE64_LENGTH = Math.ceil(MAX_STATEMENT_FILE_BYTES / 3) * 4 + 4;
const BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;

export function decodeFile(base64: string): DecodedFile {
  if (base64.length > MAX_BASE64_LENGTH) return { ok: false, reason: "too_large" };
  if (base64.length % 4 !== 0 || !BASE64_PATTERN.test(base64)) return { ok: false, reason: "invalid" };
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length > MAX_STATEMENT_FILE_BYTES) return { ok: false, reason: "too_large" };
  return { ok: true, bytes, sha256: createHash("sha256").update(bytes).digest("hex") };
}
