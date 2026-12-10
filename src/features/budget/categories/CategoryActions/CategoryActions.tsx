import { useId } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import type { CategoryActionsProps } from "./CategoryActions.types";
import { isUnused, useCategoryActions } from "./useCategoryActions";
import styles from "./CategoryActions.module.css";

export function CategoryActions({ category, others, usage, loaded = true, error, onToggleArchive, onMerge, onDelete }: CategoryActionsProps) {
  const a = useCategoryActions(onMerge, onDelete);
  const mergeId = useId();
  return (
    <section className={styles.actions} aria-label="Autres actions">
      <Button onClick={onToggleArchive}>{category.archived ? "Réactiver" : "Archiver"}</Button>
      {others.length > 0 && (
        <div className={styles.merge}>
          <Field label="Fusionner dans" htmlFor={mergeId} hint="Tout ce qui est classé ici passe dans l'autre catégorie, puis celle-ci disparaît.">
            <select id={mergeId} value={a.target} onChange={(e) => a.chooseTarget(e.target.value)}>
              <option value="">Choisir une catégorie</option>
              {others.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
          <Button variant={a.pending === "merge" ? "danger" : "secondary"} disabled={!a.target} onClick={a.requestMerge}>
            {a.pending === "merge" ? "Confirmer la fusion" : "Fusionner"}
          </Button>
        </div>
      )}
      {loaded && isUnused(usage) && (
        <Button variant="danger" onClick={a.requestDelete}>{a.pending === "delete" ? "Confirmer la suppression" : "Supprimer"}</Button>
      )}
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </section>
  );
}
