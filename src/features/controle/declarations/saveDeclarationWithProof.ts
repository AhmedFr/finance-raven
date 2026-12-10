import { PROOF_FAILED_MESSAGE, PROOF_REMOVE_FAILED_MESSAGE } from "../../../data/control/control.constants";
import { removeProof, storeProof } from "../../../data/control";
import type { SaveDeps, SaveRequest } from "./saveDeclarationWithProof.types";

export async function saveDeclarationWithProof(deps: SaveDeps, { input, file, existing }: SaveRequest): Promise<string | null> {
  const { mode, save } = deps;
  if (!file) {
    const hadStoredFile = existing?.proof?.kind === "file" && existing.proof.stored;
    if (existing && hadStoredFile && input.proof?.kind !== "file") {
      try {
        await removeProof(mode, existing.id);
      } catch {
        return PROOF_REMOVE_FAILED_MESSAGE;
      }
    }
    save(input);
    return null;
  }
  const declarationId = existing?.id ?? deps.newId();
  try {
    const proof = await storeProof({ mode, declarationId, file });
    save({ ...input, proof }, declarationId);
    return null;
  } catch {
    return PROOF_FAILED_MESSAGE;
  }
}
