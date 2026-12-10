import { describe, expect, it } from "vitest";
import { createLedger } from "../ledger/ledger";
import { buildControlPoints } from "./buildControlPoints";
import { declarationRows } from "./declarationRows";
import { CONTROL_POINT_ORDER, defaultControl } from "./index";
import type { ControlInput, ControlPointId, ControlStatus } from "./control.types";
import { makeAccount, makeDeclaration, makeEntry, makeInput, makeProfile, makeStatement, makeTransaction } from "./control.fixtures";

const status = (input: ControlInput, id: ControlPointId): ControlStatus => buildControlPoints(input).find((p) => p.id === id)!.status;
const withEntries = (entries = [makeEntry({ date: "2026-10-05" })], extra: Partial<ControlInput> = {}) =>
  makeInput({ entries, ledger: createLedger(makeProfile(), entries), ...extra });

describe("buildControlPoints", () => {
  it("follows the order and the fix paths", () => {
    const points = buildControlPoints(makeInput());
    expect(points.map((p) => p.id)).toEqual(CONTROL_POINT_ORDER);
    const paths = Object.fromEntries(points.map((p) => [p.id, p.fixPath]));
    expect(paths).toEqual({
      ledger: "/controle#livre", reconciled: "/donnees/transactions", pro_account: "/donnees/comptes", declarations: "/controle/declarations",
      declared_vs_calculated: "/controle/declarations", documents: "/donnees/import", journal: "/controle/journal", dossier: "/controle#dossier",
    });
    for (const p of points) {
      expect(p.title).not.toBe("");
      expect(p.detail).not.toBe("");
      expect(p.fixLabel).not.toBe("");
    }
  });

  describe("ledger", () => {
    it("is na without received entry", () => {
      expect(status(makeInput(), "ledger")).toBe("na");
      expect(status(withEntries([makeEntry({ status: "prevu" })]), "ledger")).toBe("na");
    });
    it("warns when a foreign receipt has no eurReceived", () => {
      expect(status(withEntries([makeEntry({ currency: "USD", eurReceived: null })]), "ledger")).toBe("warn");
    });
    it("is ok with a converted foreign receipt", () => {
      expect(status(withEntries([makeEntry({ currency: "USD", eurReceived: 90 })]), "ledger")).toBe("ok");
      expect(status(withEntries(), "ledger")).toBe("ok");
    });
  });

  describe("reconciled", () => {
    it("is na while statements are not ready", () => {
      expect(status(makeInput({ statementsReady: false }), "reconciled")).toBe("na");
    });
    it("is todo without account", () => {
      expect(status(makeInput(), "reconciled")).toBe("todo");
    });
    it("is ok when every received entry is linked, or none exists", () => {
      const account = makeAccount({ id: "acc1" });
      const entry = makeEntry({ id: "e1", date: "2026-10-05" });
      expect(status(withEntries([entry], { accounts: [account], transactions: [makeTransaction({ entryId: "e1" })] }), "reconciled")).toBe("ok");
      expect(status(makeInput({ accounts: [account] }), "reconciled")).toBe("ok");
    });
    it("warns with the count otherwise", () => {
      const input = withEntries([makeEntry({ id: "e1" }), makeEntry({ id: "e2" })], { accounts: [makeAccount()] });
      const point = buildControlPoints(input).find((p) => p.id === "reconciled")!;
      expect(point.status).toBe("warn");
      expect(point.detail).toContain("2 encaissements");
    });
  });

  describe("pro_account", () => {
    it("is todo without a pro account", () => {
      expect(status(makeInput(), "pro_account")).toBe("todo");
      expect(status(makeInput({ accounts: [makeAccount({ scope: "perso" })] }), "pro_account")).toBe("todo");
    });
    it("is ok with a pro account", () => {
      expect(status(makeInput({ accounts: [makeAccount({ scope: "pro" })] }), "pro_account")).toBe("ok");
    });
  });

  describe("declarations", () => {
    it("is na without closed period", () => {
      expect(status(makeInput(), "declarations")).toBe("na");
      expect(status(withEntries([makeEntry({ date: "2027-02-03" })]), "declarations")).toBe("na");
    });
    it("is todo when a closed period has no declaration", () => {
      expect(status(withEntries(), "declarations")).toBe("todo");
    });
    it("warns when a declaration has no proof, ok with one", () => {
      const base = withEntries();
      const key = declarationRows(base.ledger, [], base.today)[0].period.key;
      const noProof = makeDeclaration({ periodKey: key });
      const proof = makeDeclaration({ periodKey: key, proof: { kind: "reference", text: "AR" } });
      expect(status({ ...base, declarations: [noProof] }, "declarations")).toBe("warn");
      expect(status({ ...base, declarations: [proof] }, "declarations")).toBe("ok");
    });
  });

  describe("declared_vs_calculated", () => {
    it("is na without declaration", () => {
      expect(status(withEntries(), "declared_vs_calculated")).toBe("na");
    });
    it("warns on a difference, ok otherwise", () => {
      const base = withEntries();
      const key = declarationRows(base.ledger, [], base.today)[0].period.key;
      expect(status({ ...base, declarations: [makeDeclaration({ periodKey: key, declaredCa: 1050 })] }, "declared_vs_calculated")).toBe("warn");
      expect(status({ ...base, declarations: [makeDeclaration({ periodKey: key, declaredCa: 1000 })] }, "declared_vs_calculated")).toBe("ok");
    });
  });

  describe("documents", () => {
    it("is todo without statement", () => {
      expect(status(makeInput(), "documents")).toBe("todo");
    });
    it("warns in local mode with the explanation", () => {
      const point = buildControlPoints(makeInput({ statements: [makeStatement({ hasFile: true })] })).find((p) => p.id === "documents")!;
      expect(point.status).toBe("warn");
      expect(point.detail).toBe("Empreintes gardées, fichiers non conservés en mode local");
    });
    it("is ok in instance mode when every file is kept, else warns with the count", () => {
      const kept = [makeStatement({ id: "a", hasFile: true }), makeStatement({ id: "b", hasFile: true })];
      expect(status(makeInput({ mode: "instance", statements: kept }), "documents")).toBe("ok");
      const point = buildControlPoints(makeInput({ mode: "instance", statements: [...kept, makeStatement({ id: "c" })] })).find((p) => p.id === "documents")!;
      expect(point.status).toBe("warn");
      expect(point.detail).toContain("1 relevé");
    });
  });

  it("journal and dossier are ok, the journal detail gives the counters", () => {
    const journal = { ...defaultControl().journal, dropped: 3 };
    const points = buildControlPoints(makeInput({ journal }));
    const point = points.find((p) => p.id === "journal")!;
    expect(point.status).toBe("ok");
    expect(point.detail).toContain("0 événement");
    expect(point.detail).toContain("3 anciens événements");
    expect(points.find((p) => p.id === "dossier")!.status).toBe("ok");
  });
});
