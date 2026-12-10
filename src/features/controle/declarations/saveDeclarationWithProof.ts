import { PROOF_FAILED_MESSAGE } from "../../../data/control/control.constants";
import { removeProof, storeProof } from "../../../data/control";
import type { Declaration } from "../../../domain/control/control.types";
import type { SaveDeps, SaveRequest } from "./saveDeclarationWithProof.types";

export async function saveDeclarationWithProof(deps: SaveDeps, { input, file, existing }: SaveRequest): Promise<string | null> {
  const { mode, save } = deps;
  if (!file) {
    const hadStoredFile = existing?.proof?.kind === "file" && existing.proof.stored;
    if (existing && hadStoredFile && input.proof?.kind !== "file") {
      await removeProof(mode, existing.id).catch(() => undefined);
    }
    save(input);
    return null;
  }
  let target: Declaration | null = existing;
  if (!target && mode === "instance") target = save({ ...input, proof: null });
  try {
    const proof = await storeProof({ mode, declarationId: target?.id ?? "local", file });
    save({ ...input, proof });
    return null;
  } catch {
    return PROOF_FAILED_MESSAGE;
  }
}
