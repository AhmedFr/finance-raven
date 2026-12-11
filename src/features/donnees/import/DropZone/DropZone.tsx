import { Upload } from "lucide-react";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { cx } from "../../../../lib/cx";
import { ACCEPT } from "./DropZone.constants";
import type { DropZoneProps } from "./DropZone.types";
import styles from "./DropZone.module.css";

export function DropZone({ onFiles, disabled = false }: DropZoneProps) {
  const [over, setOver] = useState(false);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length > 0) onFiles(files);
  };
  const drop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    const files = Array.from(e.dataTransfer.files ?? []);
    if (files.length > 0 && !disabled) onFiles(files);
  };
  return (
    <label
      className={cx(styles.zone, over && styles.over, disabled && styles.disabled)}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <Upload size={24} aria-hidden="true" />
      <span className={styles.text}>Choisis un ou plusieurs fichiers ou dépose-les ici</span>
      <span className={styles.hint}>CSV, OFX, QFX ou PDF (LCL, Trade Republic) · import multiple possible</span>
      <input
        type="file"
        multiple
        accept={ACCEPT}
        className={styles.input}
        data-testid="statement-file-input"
        disabled={disabled}
        onChange={pick}
      />
    </label>
  );
}
