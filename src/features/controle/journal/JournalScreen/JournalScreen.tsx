import { FileDown } from "lucide-react";
import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { ScreenHeader } from "../../../../components/ScreenHeader";
import { PageIntro } from "../../../guide/PageIntro";
import { JournalEventItem } from "../JournalEventItem";
import { JournalFilters } from "../JournalFilters";
import { useJournalModel } from "./useJournalModel";
import styles from "./JournalScreen.module.css";

export function JournalScreen() {
  const m = useJournalModel();
  return (
    <section className={styles.screen}>
      <ScreenHeader eyebrow="Pro" title="Journal des modifications" intro={<PageIntro id="journal" />} />
      <p className={styles.line}>Chaque ajout, modification ou suppression importante est consigné ici, avec l'avant et l'après. Le journal garde les {m.limit} derniers événements.</p>
      <Card>
        <JournalFilters value={m.filters} onChange={m.setFilters} />
      </Card>
      {m.dropped > 0 && <p className={styles.note} data-testid="journal-dropped">{m.dropped} {m.dropped > 1 ? "événements plus anciens ont été retirés" : "événement plus ancien a été retiré"} du journal.</p>}
      <div>
        <Button variant="secondary" onClick={() => void m.exportCsv()} disabled={m.events.length === 0}>
          <FileDown size={18} aria-hidden="true" />
          Exporter le journal
        </Button>
      </div>
      {m.exportError && <p role="alert" className={styles.note}>{m.exportError}</p>}
      {m.events.length === 0 ? (
        <p className={styles.empty}>{m.total === 0 ? "Aucun événement pour l'instant." : "Aucun événement ne correspond à ces filtres."}</p>
      ) : (
        <Card>
          <ul className={styles.list} data-testid="journal-list" aria-label="Événements du journal">
            {m.events.map((e) => <JournalEventItem key={e.id} event={e} />)}
          </ul>
        </Card>
      )}
    </section>
  );
}
