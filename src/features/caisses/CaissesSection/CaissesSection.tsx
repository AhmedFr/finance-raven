import { PiggyBank } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { CAISSES_LINKS } from "./CaissesSection.constants";
import styles from "./CaissesSection.module.css";

export function CaissesSection() {
  return (
    <Card icon={PiggyBank} title="Caisses">
      <p className={styles.line}>Répartis ton argent entre impôts, vie courante et projets.</p>
      <div className={styles.links}>
        {CAISSES_LINKS.map(({ to, label }) => <Link key={to} to={to} className={styles.link}>{label}</Link>)}
      </div>
    </Card>
  );
}
