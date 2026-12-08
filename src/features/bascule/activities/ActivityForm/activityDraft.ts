import type { Activity, ActivityNature } from "../../../../domain/model.types";
import type { ActivityInput } from "../../../../store/appStore.types";
import type { ActivityDraft } from "./ActivityForm.types";

export const LABEL_REQUIRED = "Donne un nom à l'activité.";

export function initialDraft(initial: Activity | null, defaultNature: ActivityNature): ActivityDraft {
  if (!initial) {
    return { label: "", nature: defaultNature, status: "idee", sourceIds: [], mentions: "", insurance: "", notes: "" };
  }
  return {
    label: initial.label,
    nature: initial.nature,
    status: initial.status,
    sourceIds: initial.sourceIds,
    mentions: initial.invoiceMentions.join("\n"),
    insurance: initial.insurance ?? "",
    notes: initial.notes,
  };
}

export function parseMentions(raw: string): string[] {
  return raw.split("\n").map((line) => line.trim()).filter(Boolean);
}

export function appendMention(raw: string, text: string): string {
  if (parseMentions(raw).includes(text)) return raw;
  const base = raw.replace(/\s+$/, "");
  return base ? `${base}\n${text}` : text;
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

export function draftToInput(draft: ActivityDraft): ActivityInput | { error: string } {
  const label = draft.label.trim();
  if (!label) return { error: LABEL_REQUIRED };
  const insurance = draft.insurance.trim();
  return {
    label,
    nature: draft.nature,
    status: draft.status,
    sourceIds: draft.sourceIds,
    invoiceMentions: parseMentions(draft.mentions),
    insurance: insurance || null,
    notes: draft.notes.trim(),
  };
}
