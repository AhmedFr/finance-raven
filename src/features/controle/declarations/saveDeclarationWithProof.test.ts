import { describe, expect, it, vi } from "vitest";
import type { Declaration, DeclarationInput } from "../../../domain/control/control.types";
const uploadProof = vi.hoisted(() => vi.fn());
vi.mock("../../../data/control/instance/uploadProof", () => ({ uploadProof, deleteProof: vi.fn() }));

import { saveDeclarationWithProof } from "./saveDeclarationWithProof";

const input: DeclarationInput = { periodKey: "m23-23", declaredCa: 1000, declaredContributions: null, filedOn: "2026-12-10", proof: null };
const saved = (i: DeclarationInput): Declaration => ({ id: "decl-1", ...i });
const proofFile = () => new File(["accuse"], "accuse.txt", { type: "text/plain" });

describe("saveDeclarationWithProof", () => {
  it("saves a reference proof directly", async () => {
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "local", save }, { input: { ...input, proof: { kind: "reference", text: "AR 1" } }, file: null, existing: null });
    expect(failure).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps a local file proof with its hash and stored false", async () => {
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "local", save }, { input, file: proofFile(), existing: null });
    expect(failure).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
    const proof = save.mock.calls[0][0].proof;
    expect(proof).toMatchObject({ kind: "file", fileName: "accuse.txt", stored: false, size: 6 });
    expect(proof?.kind === "file" && proof.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("saves a new declaration first in instance mode, then uploads the file for its id", async () => {
    uploadProof.mockResolvedValueOnce({ kind: "file", fileName: "accuse.txt", sha256: "a".repeat(64), size: 6, mime: "text/plain", stored: true });
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "instance", save }, { input, file: proofFile(), existing: null });
    expect(failure).toBeNull();
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[0][0].proof).toBeNull();
    expect(uploadProof).toHaveBeenCalledWith("decl-1", expect.any(File), "text/plain");
    expect(save.mock.calls[1][0].proof).toMatchObject({ stored: true });
  });

  it("reports a failure when the upload fails", async () => {
    uploadProof.mockRejectedValueOnce(new Error("offline"));
    const save = vi.fn(saved);
    const failure = await saveDeclarationWithProof({ mode: "instance", save }, { input, file: proofFile(), existing: saved(input) });
    expect(failure).toBe("Le fichier n'a pas pu être enregistré, réessaie.");
  });
});
