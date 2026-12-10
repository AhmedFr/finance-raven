import { describe, expect, it } from "vitest";
import { defaultControl } from "../domain/control";
import { withDeclarationRemoved, withDeclarationSaved, withEvents } from "./controlOps";

const input = { periodKey: "m1-2", declaredCa: 100, declaredContributions: null, filedOn: "2026-11-05", proof: null };

describe("withDeclarationSaved", () => {
  it("adds a declaration with a new id", () => {
    const { data, declaration, before } = withDeclarationSaved(defaultControl(), input, () => "id-1");
    expect(before).toBeNull();
    expect(declaration.id).toBe("id-1");
    expect(data.declarations).toEqual([declaration]);
  });

  it("uses the given id for a new declaration", () => {
    const { declaration } = withDeclarationSaved(defaultControl(), input, () => "id-1", "client-id");
    expect(declaration.id).toBe("client-id");
  });

  it("replaces the declaration of the same period and keeps its id", () => {
    const first = withDeclarationSaved(defaultControl(), input, () => "id-1").data;
    const second = withDeclarationSaved(first, { ...input, declaredCa: 200 }, () => "id-2");
    expect(second.declaration.id).toBe("id-1");
    expect(second.before?.declaredCa).toBe(100);
    expect(second.data.declarations).toHaveLength(1);
  });

  it("does not mutate the previous control data", () => {
    const control = defaultControl();
    withDeclarationSaved(control, input, () => "id-1");
    expect(control.declarations).toEqual([]);
  });
});

describe("withDeclarationRemoved", () => {
  it("removes by id and reports the removed declaration", () => {
    const saved = withDeclarationSaved(defaultControl(), input, () => "id-1").data;
    const result = withDeclarationRemoved(saved, "id-1");
    expect(result.removed?.id).toBe("id-1");
    expect(result.data.declarations).toEqual([]);
  });

  it("returns the same data for an unknown id", () => {
    const control = defaultControl();
    expect(withDeclarationRemoved(control, "x")).toEqual({ data: control, removed: null });
  });
});

describe("withEvents", () => {
  it("skips null events and returns the same object when nothing is left", () => {
    const control = defaultControl();
    expect(withEvents(control, [null])).toBe(control);
  });
});
