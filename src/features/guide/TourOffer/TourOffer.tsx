import { useId } from "react";
import { Button } from "../../../components/Button";
import { useAppStore } from "../../../store/appStore";
import { useTourStore } from "../tour/tourStore";
import styles from "./TourOffer.module.css";

export function TourOffer() {
  const titleId = useId();
  const tour = useAppStore((s) => s.guide.tour);
  const setTourStatus = useAppStore((s) => s.setTourStatus);
  const start = useTourStore((s) => s.start);
  if (tour !== "unseen") return null;
  return (
    <section className={styles.offer} aria-labelledby={titleId} data-testid="tour-offer">
      <div className={styles.text}>
        <h2 id={titleId} className={styles.title}>Nouveau ici ? Fais le tour de l'app</h2>
        <p className={styles.body}>Une minute pour savoir à quoi sert chaque onglet.</p>
      </div>
      <div className={styles.actions}>
        <Button variant="primary" onClick={start}>Faire le tour</Button>
        <Button variant="ghost" onClick={() => setTourStatus("later")}>Plus tard</Button>
      </div>
    </section>
  );
}
