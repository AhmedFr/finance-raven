import { PiggyBank } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import styles from "../CaissesCard/CaissesCard.module.css";

export function CaissesIntro() {
  return (
    <Card icon={PiggyBank} title="Caisses" tone="white">
      <p className={styles.line}>Partage chaque encaissement entre impôts, vie courante et projets.</p>
      <Link to="/caisses" className={styles.link}>Créer mes caisses</Link>
    </Card>
  );
}
