import { CategoryRow } from "../CategoryRow";
import type { ArchivedCategoriesProps } from "./ArchivedCategories.types";
import styles from "./ArchivedCategories.module.css";

export function ArchivedCategories({ categories, onOpen }: ArchivedCategoriesProps) {
  if (categories.length === 0) return null;
  return (
    <details className={styles.details}>
      <summary className={styles.summary}>Catégories archivées</summary>
      <ul className={styles.list}>
        {categories.map((c) => <CategoryRow key={c.id} category={c} onOpen={() => onOpen(c.id)} />)}
      </ul>
    </details>
  );
}
