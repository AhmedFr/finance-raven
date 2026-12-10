import { PROOF_EXTENSION_MIME } from "./control.constants";

export function proofMime(file: File): string | null {
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  const fromName = PROOF_EXTENSION_MIME[ext];
  if (fromName) return fromName;
  return Object.values(PROOF_EXTENSION_MIME).includes(file.type) ? file.type : null;
}
