import { ClipboardCheck } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { CONTROL_LINKS } from "./ControlSection.constants";
import styles from "./ControlSection.module.css";

export function ControlSection() {
  return (
    <Card icon={ClipboardCheck} title="Contrôle">
      <p className={styles.line}>Vérifie que ta comptabilité tient la route : livre des recettes, déclarations URSSAF et journal des modifications.</p>
      <div className={styles.links}>
        {CONTROL_LINKS.map(({ to, label }) => <Link key={to} to={to} className={styles.link}>{label}</Link>)}
      </div>
    </Card>
  );
}
