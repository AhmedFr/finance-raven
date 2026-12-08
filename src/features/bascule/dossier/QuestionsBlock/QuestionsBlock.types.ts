import type { AccountantQuestion } from "../../../../domain/model.types";

export interface QuestionsBlockProps {
  questions: AccountantQuestion[];
  onAdd: (text: string) => void;
  onChange: (id: string, patch: Partial<Omit<AccountantQuestion, "id">>) => void;
  onRemove: (id: string) => void;
}
