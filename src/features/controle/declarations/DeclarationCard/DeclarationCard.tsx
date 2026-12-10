import { Download } from "lucide-react";
import { Button } from "../../../../components/Button";
import { Pill } from "../../../../components/Pill";
import { formatDay } from "../../../../domain/format/format";
import { urssafPeriodLabel } from "../../../../domain/dashboard/periodLabel";
import { DECLARATIONS_API_PATHS } from "../../../../instance/api/declarationsContract";
import { formatCents } from "../../../caisses/format";
import { ROW_STATUS_LABELS, ROW_STATUS_TONES } from "../declarations.constants";
import { proofSummary } from "../proofText";
import type { DeclarationCardProps } from "./DeclarationCard.types";
import styles from "./DeclarationCard.module.css";

const signed = (x: number) => `${x > 0 ? "+" : ""}${formatCents(x)}`;

export function DeclarationCard({ row, creationDate, mode, onEdit }: DeclarationCardProps) {
  const { period, declaration, difference, status, calculatedCa } = row;
  const label = urssafPeriodLabel(period, creationDate);
  const proof = declaration?.proof ?? null;
  return (
    <article className={styles.card} aria-label={`Déclaration ${label}`} data-testid="declaration-card">
      <header className={styles.header}>
        <div className={styles.titles}>
          <h2 className={styles.period}>{label}</h2>
          <span className={styles.sub}>Échéance {formatDay(period.due)}</span>
        </div>
        <Pill tone={ROW_STATUS_TONES[status]}>{ROW_STATUS_LABELS[status]}</Pill>
      </header>
      <dl className={styles.figures}>
        <div><dt>CA calculé</dt><dd className="num">{formatCents(calculatedCa)}</dd></div>
        <div><dt>CA déclaré</dt><dd className="num">{declaration ? formatCents(declaration.declaredCa) : "Non déclaré"}</dd></div>
        <div><dt>Écart</dt><dd className="num" data-testid="declaration-diff">{difference === null ? "Aucun écart" : signed(difference)}</dd></div>
        {declaration && declaration.declaredContributions !== null && (
          <div><dt>Cotisations déclarées</dt><dd className="num">{formatCents(declaration.declaredContributions)}</dd></div>
        )}
        {declaration && <div><dt>Déclarée le</dt><dd>{formatDay(declaration.filedOn)}</dd></div>}
      </dl>
      {declaration && <p className={styles.proof} data-testid="declaration-proof">{proofSummary(proof)}</p>}
      <div className={styles.actions}>
        {declaration && mode === "instance" && proof?.kind === "file" && proof.stored && (
          <a className={styles.download} href={DECLARATIONS_API_PATHS.proof(declaration.id)} download={proof.fileName}>
            <Download size={16} aria-hidden="true" />
            Télécharger la preuve
          </a>
        )}
        <Button variant={declaration ? "secondary" : "primary"} onClick={onEdit}>{declaration ? "Modifier" : "Déclarer"}</Button>
      </div>
    </article>
  );
}
