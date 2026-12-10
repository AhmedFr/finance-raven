import { Upload } from "lucide-react";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { cx } from "../../../../lib/cx";
import { ACCEPT } from "./DropZone.constants";
import type { DropZoneProps } from "./DropZone.types";
import styles from "./DropZone.module.css";

export function DropZone({ onFile, disabled = false }: DropZoneProps) {
  const [over, setOver] = useState(false);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onFile(file);
  };
  const drop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && !disabled) onFile(file);
  };
  return (
    <label
      className={cx(styles.zone, over && styles.over, disabled && styles.disabled)}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <Upload size={24} aria-hidden="true" />
      <span className={styles.text}>Choisis un fichier ou dépose-le ici</span>
      <span className={styles.hint}>CSV, OFX ou QFX</span>
      <input type="file" accept={ACCEPT} className={styles.input} data-testid="statement-file-input" disabled={disabled} onChange={pick} />
    </label>
  );
}
