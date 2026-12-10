import type { ProofMode } from "./control.types";

export async function removeProof(mode: ProofMode, declarationId: string): Promise<void> {
  if (mode !== "instance") return;
  const { deleteProof } = await import("./instance/uploadProof");
  await deleteProof(declarationId);
}
