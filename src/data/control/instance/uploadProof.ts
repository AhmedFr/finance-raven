import { createRequester } from "../../../instance/api/request";
import { DECLARATIONS_API_PATHS, storedProofSchema } from "../../../instance/api/declarationsContract";
import { bytesToBase64 } from "../../statements/instance/base64";
import type { FileProof } from "../../../domain/control/control.types";

const request = createRequester((input, init) => fetch(input, init));

export async function uploadProof(declarationId: string, file: File, mime: string): Promise<FileProof> {
  const base64 = bytesToBase64(new Uint8Array(await file.arrayBuffer()));
  const stored = await request("POST", DECLARATIONS_API_PATHS.proofs, {
    body: { declarationId, fileName: file.name, mime, base64 },
    schema: storedProofSchema,
  });
  return { kind: "file", fileName: stored.fileName, sha256: stored.sha256, size: stored.size, mime: stored.mime, stored: true };
}

export async function deleteProof(declarationId: string): Promise<void> {
  await request("DELETE", DECLARATIONS_API_PATHS.proof(declarationId));
}
