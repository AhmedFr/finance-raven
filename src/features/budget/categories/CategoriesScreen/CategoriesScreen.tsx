import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "../../../../components/Button";
import { ScreenHeader } from "../../../../components/ScreenHeader";
import { PageIntro } from "../../../guide/PageIntro";
import { Toast } from "../../../../components/Toast";
import { ArchivedCategories } from "../ArchivedCategories";
import { CategoryGroup } from "../CategoryGroup";
import { CategorySheet, type CategorySheetState } from "../CategorySheet";
import { RulesSection } from "../RulesSection";
import { TotalTargetField } from "../TotalTargetField";
import { useNotice } from "../useNotice";
import { useCategoriesModel } from "./useCategoriesModel";
import styles from "./CategoriesScreen.module.css";

export function CategoriesScreen() {
  const m = useCategoriesModel();
  const { notice, show, dismiss } = useNotice();
  const [sheet, setSheet] = useState<CategorySheetState>({ mode: "closed" });
  const open = (id: string) => setSheet({ mode: "edit", id });
  return (
    <section className={styles.screen}>
      <ScreenHeader eyebrow="Budget" title="Catégories et règles" intro={<PageIntro id="categories" />} />
      <TotalTargetField value={m.totalTarget} onCommit={m.setTotalTarget} />
      <div>
        <Button variant="primary" onClick={() => setSheet({ mode: "new" })}><Plus size={18} aria-hidden="true" />Ajouter une catégorie</Button>
      </div>
      <CategoryGroup title="Perso" categories={m.perso} onOpen={open} />
      <CategoryGroup title="Pro" categories={m.pro} onOpen={open} />
      <ArchivedCategories categories={m.archived} onOpen={open} />
      <RulesSection onNotice={show} />
      <CategorySheet state={sheet} onClose={() => setSheet({ mode: "closed" })} />
      {notice && <Toast message={notice} onClose={dismiss} />}
    </section>
  );
}
