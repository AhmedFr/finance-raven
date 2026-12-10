import { CategoryRow } from "../CategoryRow";
import type { CategoryGroupProps } from "./CategoryGroup.types";
import styles from "./CategoryGroup.module.css";

export function CategoryGroup({ title, categories, onOpen }: CategoryGroupProps) {
  return (
    <section className={styles.group} aria-label={title}>
      <h2 className={styles.title}>{title}</h2>
      {categories.length === 0 ? (
        <p className={styles.empty}>Aucune catégorie.</p>
      ) : (
        <ul className={styles.list}>
          {categories.map((c) => <CategoryRow key={c.id} category={c} onOpen={() => onOpen(c.id)} />)}
        </ul>
      )}
    </section>
  );
}
