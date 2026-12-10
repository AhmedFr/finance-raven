import type { CategoryRule } from "../../../../domain/budget/budget.types";

export interface RuleRowProps {
  rule: CategoryRule;
  categoryLabel: string;
  accountLabel: string | null;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: "up" | "down") => void;
  onEdit: () => void;
  onDelete: () => void;
}
