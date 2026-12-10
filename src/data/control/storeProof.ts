import type { FileProof } from "../../domain/control/control.types";
import { sha256Hex } from "../../domain/statements";
import { proofMime } from "./proofMime";
import type { StoreProofInput } from "./control.types";

export async function storeProof({ mode, declarationId, file }: StoreProofInput): Promise<FileProof> {
  const mime = proofMime(file) ?? "text/plain";
  if (mode === "instance") {
    const { uploadProof } = await import("./instance/uploadProof");
    return uploadProof(declarationId, file, mime);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  return { kind: "file", fileName: file.name, sha256: await sha256Hex(bytes), size: bytes.length, mime, stored: false };
}
