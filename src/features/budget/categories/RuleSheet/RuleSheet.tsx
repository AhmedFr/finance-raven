import { Drawer } from "../../../../components/Drawer";
import { activeCategories } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { useStatementsData } from "../../../donnees/data";
import { RuleForm } from "../RuleForm";
import type { RuleSheetProps } from "./RuleSheet.types";

export function RuleSheet({ state, onClose }: RuleSheetProps) {
  const rules = useAppStore((s) => s.budget.rules);
  const allCategories = useAppStore((s) => s.budget.categories);
  const addRule = useAppStore((s) => s.addRule);
  const updateRule = useAppStore((s) => s.updateRule);
  const { accounts } = useStatementsData();
  const editing = state.mode === "edit" ? rules.find((r) => r.id === state.id) ?? null : null;
  const current = editing ? allCategories.find((c) => c.id === editing.categoryId) : undefined;
  const categories = activeCategories(allCategories);
  const options = current && current.archived ? [current, ...categories] : categories;

  return (
    <Drawer open={state.mode !== "closed"} title="Règle" onClose={onClose}>
      {state.mode !== "closed" && (
        <RuleForm
          key={editing?.id ?? "new"} initial={editing} categories={options} accounts={accounts}
          onSubmit={(input) => { if (editing) updateRule(editing.id, input); else addRule(input); onClose(); }}
          onCancel={onClose}
        />
      )}
    </Drawer>
  );
}
