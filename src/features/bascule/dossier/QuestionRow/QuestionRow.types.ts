import type { AccountantQuestion } from "../../../../domain/model.types";

export interface QuestionRowProps {
  index: number;
  question: AccountantQuestion;
  onChange: (patch: Partial<Omit<AccountantQuestion, "id">>) => void;
  onRemove: () => void;
}
