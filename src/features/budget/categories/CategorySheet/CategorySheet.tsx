import { Drawer } from "../../../../components/Drawer";
import { CategoryActions } from "../CategoryActions";
import { CategoryForm } from "../CategoryForm";
import type { CategorySheetProps } from "./CategorySheet.types";
import { useCategorySheet } from "./useCategorySheet";

export function CategorySheet(props: CategorySheetProps) {
  const s = useCategorySheet(props);
  const { state } = props;
  return (
    <Drawer open={state.mode !== "closed"} title={state.mode === "new" ? "Nouvelle catégorie" : "Catégorie"} onClose={s.close}>
      {state.mode !== "closed" && (
        <>
          <CategoryForm key={s.editing?.id ?? "new"} initial={s.editing} onSubmit={s.save} onCancel={s.close} />
          {s.editing && (
            <CategoryActions
              category={s.editing} others={s.others} usage={s.usage} loaded={s.loaded} error={s.error}
              onToggleArchive={s.toggleArchive} onMerge={s.merge} onDelete={s.remove}
            />
          )}
        </>
      )}
    </Drawer>
  );
}
