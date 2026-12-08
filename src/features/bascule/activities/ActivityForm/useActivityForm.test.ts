import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Activity } from "../../../../domain/model.types";
import { LABEL_REQUIRED, appendMention, draftToInput, initialDraft, parseMentions, toggleId } from "./activityDraft";
import { useActivityForm } from "./useActivityForm";

const existing: Activity = {
  id: "a1", label: "Atelier", nature: "bic_services", status: "a_declarer", sourceIds: ["s1"],
  invoiceMentions: ["Mention A", "Mention B"], insurance: "RC pro", notes: "Note",
};

describe("activityDraft", () => {
  it("starts empty with the default nature, or from an existing activity", () => {
    expect(initialDraft(null, "bnc")).toMatchObject({ label: "", nature: "bnc", status: "idee", sourceIds: [] });
    expect(initialDraft(existing, "bnc")).toMatchObject({ label: "Atelier", mentions: "Mention A\nMention B", insurance: "RC pro" });
  });
  it("parses mentions one per line and ignores blanks", () => {
    expect(parseMentions(" A \n\n B\n")).toEqual(["A", "B"]);
  });
  it("appends a suggestion on a new line without duplicating it", () => {
    expect(appendMention("", "A")).toBe("A");
    expect(appendMention("A\n", "B")).toBe("A\nB");
    expect(appendMention("A\nB", "B")).toBe("A\nB");
  });
  it("toggles ids", () => {
    expect(toggleId(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleId(["a", "b"], "a")).toEqual(["b"]);
  });
  it("requires a label and normalises fields", () => {
    expect(draftToInput({ ...initialDraft(null, "bnc"), label: "  " })).toEqual({ error: LABEL_REQUIRED });
    expect(draftToInput({ ...initialDraft(null, "bnc"), label: " Cours ", mentions: "X\n\nY", insurance: " ", notes: " n " })).toEqual({
      label: "Cours", nature: "bnc", status: "idee", sourceIds: [], invoiceMentions: ["X", "Y"], insurance: null, notes: "n",
    });
  });
});

describe("useActivityForm", () => {
  it("blocks submit without a label then submits the parsed input", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useActivityForm({ initial: null, defaultNature: "bnc", onSubmit }));
    act(() => result.current.submit({ preventDefault: () => undefined } as never));
    expect(result.current.error).toBe(LABEL_REQUIRED);
    expect(onSubmit).not.toHaveBeenCalled();
    act(() => { result.current.set("label", "Cours"); result.current.toggleSource("s1"); result.current.addMention("M"); });
    act(() => result.current.submit({ preventDefault: () => undefined } as never));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ label: "Cours", sourceIds: ["s1"], invoiceMentions: ["M"] }));
    expect(result.current.error).toBeNull();
  });
});
