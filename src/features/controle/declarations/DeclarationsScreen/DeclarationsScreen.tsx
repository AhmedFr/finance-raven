import { useState } from "react";
import { ScreenHeader } from "../../../../components/ScreenHeader";
import { PageIntro } from "../../../guide/PageIntro";
import { Toast } from "../../../../components/Toast";
import { useNotice } from "../../../budget/categories/useNotice";
import { DeclarationCard } from "../DeclarationCard";
import { DeclarationSheet } from "../DeclarationSheet";
import { useDeclarationsModel } from "./useDeclarationsModel";
import styles from "./DeclarationsScreen.module.css";

export function DeclarationsScreen() {
  const m = useDeclarationsModel();
  const { notice, show, dismiss } = useNotice();
  const [editing, setEditing] = useState<string | null>(null);
  const row = m.rows.find((r) => r.period.key === editing) ?? null;
  return (
    <section className={styles.screen}>
      <ScreenHeader eyebrow="Pro" title="Déclarations URSSAF" intro={<PageIntro id="declarations" />} />
      <p className={styles.line}>Compare le CA que tu as déclaré à celui que l'app calcule, période par période, et garde la preuve de chaque déclaration.</p>
      {m.rows.length === 0 && <p className={styles.empty}>Aucune période à afficher pour l'instant.</p>}
      {m.rows.map((r) => (
        <DeclarationCard key={r.period.key} row={r} creationDate={m.creationDate} mode={m.mode} onEdit={() => setEditing(r.period.key)} />
      ))}
      <DeclarationSheet row={row} today={m.today} creationDate={m.creationDate} onClose={() => setEditing(null)} onDone={(message) => { setEditing(null); show(message); }} />
      {notice && <Toast message={notice} onClose={dismiss} />}
    </section>
  );
}
