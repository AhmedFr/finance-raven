import { describe, expect, it, vi } from "vitest";
import { storeProof } from "./storeProof";

const uploadProof = vi.hoisted(() => vi.fn());
vi.mock("./instance/uploadProof", () => ({ uploadProof, deleteProof: vi.fn() }));

const file = (name: string, type: string) => new File(["abc"], name, { type });

describe("storeProof", () => {
  it("hashes locally and never stores the file", async () => {
    const proof = await storeProof({ mode: "local", declarationId: "d1", file: file("accuse.pdf", "application/pdf") });
    expect(proof).toEqual({
      kind: "file", fileName: "accuse.pdf", mime: "application/pdf", size: 3, stored: false,
      sha256: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    });
    expect(uploadProof).not.toHaveBeenCalled();
  });

  it("uploads through the instance module in instance mode", async () => {
    uploadProof.mockResolvedValueOnce({ kind: "file", fileName: "a.png", sha256: "b".repeat(64), size: 3, mime: "image/png", stored: true });
    const proof = await storeProof({ mode: "instance", declarationId: "d1", file: file("a.png", "image/png") });
    expect(uploadProof).toHaveBeenCalledWith("d1", expect.any(File), "image/png");
    expect(proof.stored).toBe(true);
  });
});
