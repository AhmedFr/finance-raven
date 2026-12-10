import type { CategoryChipsProps } from "./CategoryChips.types";
import { SHORTCUT_COUNT } from "./CategoryChips.constants";
import styles from "./CategoryChips.module.css";

export function CategoryChips({ categories, disabled = false, onPick }: CategoryChipsProps) {
  return (
    <div role="group" aria-label="Choisir une catégorie" className={styles.chips}>
      {categories.map((c, i) => (
        <button
          key={c.id}
          type="button"
          className={styles.chip}
          aria-disabled={disabled || undefined}
          aria-keyshortcuts={i < SHORTCUT_COUNT ? String(i + 1) : undefined}
          onClick={() => { if (!disabled) onPick(c.id); }}
        >
          {i < SHORTCUT_COUNT && <kbd className={styles.key} aria-hidden="true">{i + 1}</kbd>}
          {c.label}
        </button>
      ))}
    </div>
  );
}
