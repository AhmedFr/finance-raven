import type { ReactNode } from "react";
import type { Category, UncategorizedItem } from "../../../../domain/budget/budget.types";

export interface UncategorizedQueueProps {
  count: number;
  item: UncategorizedItem | null;
  accountLabel: string;
  chips: Category[];
  ruleOn: boolean;
  match: string;
  busy: boolean;
  onPick: (categoryId: string) => void;
  onSkip: () => void;
  onRuleToggle: (on: boolean) => void;
  onMatchChange: (value: string) => void;
  children?: ReactNode;
}
