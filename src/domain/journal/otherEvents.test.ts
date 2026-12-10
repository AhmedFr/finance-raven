import { describe, expect, it } from "vitest";
import type { Allocation } from "../caisses/caisses.types";
import type { CategoryRule } from "../budget/budget.types";
import type { Declaration } from "./../control/control.types";
import { allocationRemovedEvent, allocationsAddedEvent } from "./allocationEvents";
import { backupImportedEvent } from "./backupImportedEvent";
import { declarationDeletedEvent, declarationSavedEvent } from "./declarationEvents";
import { reconciliationEvent } from "./reconciliationEvent";
import { ruleCreatedEvent, ruleDeletedEvent, ruleEditedEvent } from "./ruleEvents";
import { CTX } from "./journal.fixtures";

const alloc = (id: string, envelopeId: string, amount: number): Allocation => ({
  id, envelopeId, date: "2026-11-03", amount, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null,
});
const envelopes = { env1: "Réserve fiscale", env2: "Vacances" };

describe("reconciliationEvent", () => {
  it("describes a receipt link", () => {
    const e = reconciliationEvent(CTX, { kind: "receipt", subjectId: "e1", label: "Mission", transactionLabel: "VIR ACME", date: "2026-10-06", amount: 1000, currency: "EUR" });
    expect(e).toMatchObject({ kind: "reconciliation_confirmed", subjectId: "e1", changes: [] });
    expect(e.summary).toContain("encaissement « Mission »");
    expect(e.summary).toContain("VIR ACME");
    expect(e.summary).toContain("6 oct. 2026");
  });

  it("describes a tax payment link", () => {
    const e = reconciliationEvent(CTX, { kind: "tax_payment", subjectId: "urssaf:m1", label: "URSSAF", transactionLabel: "URSSAF", date: "2026-10-06", amount: 300, currency: "EUR" });
    expect(e.summary).toContain("paiement d'impôt");
  });
});

describe("allocation events", () => {
  it("returns null for no allocation", () => {
    expect(allocationsAddedEvent(CTX, [], envelopes)).toBeNull();
  });

  it("builds one event for one allocation", () => {
    const e = allocationsAddedEvent(CTX, [alloc("a1", "env1", 250)], envelopes)!;
    expect(e.kind).toBe("allocation_added");
    expect(e.subjectId).toBe("a1");
    expect(e.summary).toContain("Réserve fiscale");
    expect(e.changes).toHaveLength(1);
  });

  it("builds one event for several allocations", () => {
    const e = allocationsAddedEvent(CTX, [alloc("a1", "env1", 250), alloc("a2", "env2", 100)], envelopes)!;
    expect(e.subjectId).toBeNull();
    expect(e.summary).toBe("2 affectations ajoutées");
    expect(e.changes.map((c) => c.field)).toEqual(["Réserve fiscale", "Vacances"]);
    expect(e.changes[1].after).toMatch(/100/);
  });

  it("builds the removed event", () => {
    const e = allocationRemovedEvent(CTX, alloc("a1", "env1", 250), "Réserve fiscale");
    expect(e).toMatchObject({ kind: "allocation_removed", subjectId: "a1" });
    expect(e.summary).toContain("Réserve fiscale");
  });
});

const rule: CategoryRule = { id: "r1", match: "netflix", categoryId: "c1", accountId: null, sign: null, priority: 1, createdAt: "2026-11-01" };
const categories = { c1: "Loisirs", c2: "Abonnements" };

describe("rule events", () => {
  it("builds created and deleted events", () => {
    expect(ruleCreatedEvent(CTX, rule, "Loisirs")).toMatchObject({ kind: "category_rule_created", subjectId: "r1" });
    expect(ruleCreatedEvent(CTX, rule, "Loisirs").summary).toBe("Règle créée : « netflix » vers Loisirs");
    expect(ruleDeletedEvent(CTX, rule, "Loisirs")).toMatchObject({ kind: "category_rule_deleted", subjectId: "r1" });
  });

  it("returns null when nothing changed", () => {
    expect(ruleEditedEvent(CTX, rule, { ...rule, createdAt: "2027-01-01" }, categories)).toBeNull();
  });

  it("lists the changed fields with names", () => {
    const e = ruleEditedEvent(CTX, rule, { ...rule, categoryId: "c2", match: "spotify", sign: "debit", priority: 3, accountId: "acc1" }, categories)!;
    expect(e.kind).toBe("category_rule_edited");
    expect(e.changes.map((c) => c.field)).toEqual(["Texte", "Catégorie", "Compte", "Sens", "Priorité"]);
    expect(e.changes[1]).toMatchObject({ before: "Loisirs", after: "Abonnements" });
    expect(e.changes[2]).toMatchObject({ before: "Tous les comptes" });
    expect(e.changes[3]).toMatchObject({ before: "Tous", after: "Sorties" });
  });
});

const decl: Declaration = { id: "d1", periodKey: "m1", declaredCa: 1500, declaredContributions: null, filedOn: "2027-01-05", proof: null };
const file = { kind: "file" as const, fileName: "ar.pdf", sha256: "0123456789abcdef".repeat(4), size: 1234, mime: "application/pdf", stored: true };

describe("declaration events", () => {
  it("lists every field for a new declaration", () => {
    const e = declarationSavedEvent(CTX, null, decl, "oct. 2026")!;
    expect(e).toMatchObject({ kind: "declaration_saved", subjectId: "d1" });
    expect(e.summary).toContain("oct. 2026");
    expect(e.changes.map((c) => c.field)).toEqual(["CA déclaré", "Cotisations déclarées", "Déclarée le", "Preuve"]);
    expect(e.changes[1].after).toBe("Non renseignées");
  });

  it("returns null when nothing changed", () => {
    expect(declarationSavedEvent(CTX, decl, { ...decl }, "oct. 2026")).toBeNull();
  });

  it("detects a change below the displayed rounding", () => {
    expect(declarationSavedEvent(CTX, decl, { ...decl, declaredCa: 1500.4 }, "oct. 2026")).not.toBeNull();
  });

  it("shows only the file name and 12 hex chars of the hash", () => {
    const e = declarationSavedEvent(CTX, decl, { ...decl, proof: file }, "oct. 2026")!;
    expect(e.changes).toEqual([{ field: "Preuve", before: "Aucune", after: "ar.pdf (0123456789ab)" }]);
    const json = JSON.stringify(e);
    expect(json).not.toContain(file.sha256);
  });

  it("shows the reference text", () => {
    const e = declarationSavedEvent(CTX, decl, { ...decl, proof: { kind: "reference", text: "Accusé de réception URSSAF" } }, "oct. 2026")!;
    expect(e.changes[0].after).toBe("Accusé de réception URSSAF");
  });

  it("builds the deleted event", () => {
    expect(declarationDeletedEvent(CTX, decl, "oct. 2026")).toMatchObject({ kind: "declaration_deleted", subjectId: "d1", changes: [] });
  });
});

describe("backupImportedEvent", () => {
  it("counts entries and clients", () => {
    const e = backupImportedEvent(CTX, { entries: 12, sources: 3 });
    expect(e).toMatchObject({ kind: "backup_imported", subjectId: null });
    expect(e.summary).toBe("Sauvegarde importée : 12 encaissements, 3 clients");
    expect(backupImportedEvent(CTX, { entries: 1, sources: 1 }).summary).toBe("Sauvegarde importée : 1 encaissement, 1 client");
  });
});
