import { Info, X } from "lucide-react";
import { useAppStore } from "../../../store/appStore";
import { PAGE_INTROS } from "./PageIntro.constants";
import type { PageIntroProps } from "./PageIntro.types";
import styles from "./PageIntro.module.css";

export function PageIntro({ id }: PageIntroProps) {
  const hidden = useAppStore((s) => s.guide.hiddenIntros.includes(id));
  const hideIntro = useAppStore((s) => s.hideIntro);
  if (hidden) return null;
  return (
    <p className={styles.intro} data-testid="page-intro">
      <Info size={16} aria-hidden="true" className={styles.icon} />
      <span className={styles.text}>{PAGE_INTROS[id]}</span>
      <button type="button" className={styles.hide} onClick={() => hideIntro(id)} aria-label="Masquer l'explication">
        <X size={16} aria-hidden="true" />
      </button>
    </p>
  );
}
