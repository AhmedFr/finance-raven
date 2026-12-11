import { sha256Hex } from "../../../../domain/statements";
import type { LoadedFile } from "./importFlow.types";

const MIME_PATTERN = /^[\w.+-]+\/[\w.+-]+$/;

export function guessMime(name: string, declared: string): string {
  if (declared.length <= 100 && MIME_PATTERN.test(declared)) return declared;
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".ofx") || lower.endsWith(".qfx")) return "application/x-ofx";
  if (lower.endsWith(".csv")) return "text/csv";
  return "text/plain";
}

export async function loadFile(file: File): Promise<LoadedFile> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return { name: file.name, bytes, sha256: await sha256Hex(bytes), mime: guessMime(file.name, file.type) };
}
