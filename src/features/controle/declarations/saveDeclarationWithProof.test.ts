import { describe, expect, it, vi } from "vitest";
import type { Declaration, DeclarationInput } from "../../../domain/control/control.types";
const uploadProof = vi.hoisted(() => vi.fn());
const deleteProof = vi.hoisted(() => vi.fn());
vi.mock("../../../data/control/instance/uploadProof", () => ({ uploadProof, deleteProof }));

import { saveDeclarationWithProof } from "./saveDeclarationWithProof";

const input: DeclarationInput = { periodKey: "m23-23", declaredCa: 1000, declaredContributions: null, filedOn: "2026-12-10", proof: null };
const saved = (i: DeclarationInput, id?: string): Declaration => ({ id: id ?? "decl-1", ...i });
const proofFile = () => new File(["accuse"], "accuse.txt", { type: "text/plain" });

describe("saveDeclarationWithProof", () => {
  it("saves a reference proof directly", async () => {
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "local", save, newId: () => "decl-1" }, { input: { ...input, proof: { kind: "reference", text: "AR 1" } }, file: null, existing: null });
    expect(failure).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps a local file proof with its hash and stored false", async () => {
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "local", save, newId: () => "decl-1" }, { input, file: proofFile(), existing: null });
    expect(failure).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
    const proof = save.mock.calls[0][0].proof;
    expect(proof).toMatchObject({ kind: "file", fileName: "accuse.txt", stored: false, size: 6 });
    expect(proof?.kind === "file" && proof.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("uploads a new instance proof under a fresh id, then saves once with that id", async () => {
    uploadProof.mockResolvedValueOnce({ kind: "file", fileName: "accuse.txt", sha256: "a".repeat(64), size: 6, mime: "text/plain", stored: true });
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "instance", save, newId: () => "decl-new" }, { input, file: proofFile(), existing: null });
    expect(failure).toBeNull();
    expect(uploadProof).toHaveBeenCalledWith("decl-new", expect.any(File), "text/plain");
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][0].proof).toMatchObject({ stored: true });
    expect(save.mock.calls[0][1]).toBe("decl-new");
  });

  it("saves nothing when the upload fails", async () => {
    uploadProof.mockRejectedValueOnce(new Error("offline"));
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "instance", save, newId: () => "decl-new" }, { input, file: proofFile(), existing: null });
    expect(failure).toBe("Le fichier n'a pas pu être enregistré, réessaie.");
    expect(save).not.toHaveBeenCalled();
  });

  it("aborts without saving when deleting the stored proof fails", async () => {
    deleteProof.mockRejectedValueOnce(new Error("offline"));
    const save = vi.fn(saved);
    const existing = saved({ ...input, proof: { kind: "file", fileName: "a.txt", sha256: "a".repeat(64), size: 6, mime: "text/plain", stored: true } });
    const failure = await saveDeclarationWithProof(
      { mode: "instance", save, newId: () => "decl-1" },
      { input: { ...input, proof: { kind: "reference", text: "AR 1" } }, file: null, existing },
    );
    expect(failure).toBe("Le fichier justificatif n'a pas pu être supprimé, réessaie.");
    expect(save).not.toHaveBeenCalled();
  });
});
