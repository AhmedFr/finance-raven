import { Database } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { DATA_LINKS } from "./DataSection.constants";
import styles from "./DataSection.module.css";

export function DataSection() {
  return (
    <Card icon={Database} title="Données">
      <p className={styles.line}>Importe tes relevés bancaires et rapproche-les de tes encaissements.</p>
      <div className={styles.links}>
        {DATA_LINKS.map(({ to, label }) => <Link key={to} to={to} className={styles.link}>{label}</Link>)}
      </div>
    </Card>
  );
}
