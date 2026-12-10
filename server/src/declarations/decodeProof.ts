import { createHash } from "node:crypto";
import { MAX_PROOF_FILE_BYTES } from "../../../src/instance/api/declarationsContract";

export type DecodedProof =
  | { ok: true; bytes: Buffer; sha256: string }
  | { ok: false; reason: "too_large" | "invalid" };

const MAX_BASE64_LENGTH = Math.ceil(MAX_PROOF_FILE_BYTES / 3) * 4 + 4;
const BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;

export function decodeProof(base64: string): DecodedProof {
  if (base64.length > MAX_BASE64_LENGTH) return { ok: false, reason: "too_large" };
  if (base64.length % 4 !== 0 || !BASE64_PATTERN.test(base64)) return { ok: false, reason: "invalid" };
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length > MAX_PROOF_FILE_BYTES) return { ok: false, reason: "too_large" };
  return { ok: true, bytes, sha256: createHash("sha256").update(bytes).digest("hex") };
}
