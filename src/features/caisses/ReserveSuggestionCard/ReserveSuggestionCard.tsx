import { Link } from "react-router";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { FxNote } from "../../../components/FxNote";
import { MicroExitNotice } from "../../../components/MicroExitNotice";
import { ReserveCalculation } from "./ReserveCalculation";
import type { ReserveSuggestionCardProps } from "./ReserveSuggestionCard.types";
import styles from "./ReserveSuggestionCard.module.css";

export function ReserveSuggestionCard({ year, currentYear, microExitYear, suggestion, state, quotes, currencies, onApply }: ReserveSuggestionCardProps) {
  return (
    <div data-testid="reserve-suggestion">
      <Card title="Combien garder pour les impôts" tone="white">
        {suggestion === null ? (
          <>
            <p className={styles.text}>
              Aucun revenu attendu en {year}. Pour avoir une proposition, ajoute une projection ou un encaissement prévu.
            </p>
            <div className={styles.links}>
              <Link to="/bascule/calendrier" className={styles.link}>Ajouter une projection</Link>
              <Link to="/encaissements" className={styles.link}>Ajouter un encaissement prévu</Link>
            </div>
          </>
        ) : (
          <>
            <p className={styles.headline}>
              <span className={styles.percent}>{suggestion.percent} %</span> de chaque encaissement, pour {year}
            </p>
            {microExitYear !== null && <MicroExitNotice exitYear={microExitYear} currentYear={currentYear} />}
            {year !== currentYear && (
              <p className={styles.text}>Ce pourcentage est pour {year}. Applique-le quand les encaissements de {year} commencent.</p>
            )}
            <ReserveCalculation suggestion={suggestion} />
            <p className={styles.note}>
              C'est une estimation. La CFE (cotisation foncière des entreprises) n'est pas comprise. Les montants projetés
              viennent de tes projections dans Bascule.
            </p>
            <Link to="/bascule/calendrier" className={styles.link}>Voir les projections dans Bascule</Link>
            <FxNote quotes={quotes} currencies={currencies} />
            {state === "available" && <div><Button variant="primary" onClick={onApply}>Appliquer</Button></div>}
            {state === "no_envelope" && (
              <p className={styles.text}>
                Pour appliquer ce pourcentage, il te faut une caisse de type Réserve fiscale.{" "}
                <Link to="/caisses" className={styles.link}>Aller aux caisses</Link>
              </p>
            )}
            <p role="status" className={styles.status}>
              {state === "to_save" && `${suggestion.percent} % est rempli à l'étape 1. Appuie sur « Enregistrer la règle » pour le garder.`}
              {state === "saved" && `Ta règle garde déjà ${suggestion.percent} %.`}
            </p>
          </>
        )}
      </Card>
    </div>
  );
}
