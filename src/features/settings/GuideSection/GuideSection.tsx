import { Compass } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { useAppStore } from "../../../store/appStore";
import { useTourStore } from "../../guide/tour/tourStore";
import styles from "./GuideSection.module.css";

export function GuideSection() {
  const navigate = useNavigate();
  const start = useTourStore((s) => s.start);
  const showChecklist = useAppStore((s) => s.showChecklist);
  const showAllIntros = useAppStore((s) => s.showAllIntros);
  const hasHiddenIntros = useAppStore((s) => s.guide.hiddenIntros.length > 0);
  const openChecklist = () => { showChecklist(); navigate("/"); };
  return (
    <Card icon={Compass} title="Guide">
      <p className={styles.line}>Besoin d'un coup de main pour t'y retrouver ? Relance la visite ou la liste des premières choses à régler.</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={start}>Faire le tour</Button>
        <Button variant="secondary" onClick={openChecklist}>Afficher « Bien démarrer »</Button>
        <Button variant="secondary" onClick={showAllIntros} disabled={!hasHiddenIntros}>Réafficher les explications des pages</Button>
      </div>
    </Card>
  );
}
