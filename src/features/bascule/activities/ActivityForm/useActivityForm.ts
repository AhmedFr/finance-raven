import { useState, type FormEvent } from "react";
import type { ActivityDraft, ActivityFormProps } from "./ActivityForm.types";
import { appendMention, draftToInput, initialDraft, toggleId } from "./activityDraft";

export function useActivityForm({ initial, defaultNature, onSubmit }: Pick<ActivityFormProps, "initial" | "defaultNature" | "onSubmit">) {
  const [draft, setDraft] = useState<ActivityDraft>(() => initialDraft(initial, defaultNature));
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ActivityDraft>(key: K, value: ActivityDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const toggleSource = (id: string) => setDraft((d) => ({ ...d, sourceIds: toggleId(d.sourceIds, id) }));
  const addMention = (text: string) => setDraft((d) => ({ ...d, mentions: appendMention(d.mentions, text) }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToInput(draft);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    onSubmit(result);
  };

  return { draft, error, set, toggleSource, addMention, submit };
}
