import { PiggyBank } from "lucide-react";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import type { CaissesSetupCardProps } from "./CaissesSetupCard.types";
import styles from "./CaissesSetupCard.module.css";

export function CaissesSetupCard({ onSetup }: CaissesSetupCardProps) {
  return (
    <Card icon={PiggyBank} title="Créer tes caisses">
      <p className={styles.text}>Une caisse met de côté une part de ton argent pour un usage précis : impôts, vie courante, projets. Ton argent reste sur tes comptes, les caisses ne font que le répartir sur le papier.</p>
      <p className={styles.text}>À chaque encaissement, tu choisis comment le partager selon une règle que tu fixes une fois pour toutes.</p>
      <Button variant="primary" onClick={onSetup}>Créer mes caisses</Button>
    </Card>
  );
}
