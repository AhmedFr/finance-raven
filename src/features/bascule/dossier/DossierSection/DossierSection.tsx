import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../../../store/appStore";
import { CaTables } from "../CaTables";
import { ChargesBlock } from "../ChargesBlock";
import { DossierActions } from "../DossierActions";
import { GoalsBlock } from "../GoalsBlock";
import { QuestionsBlock } from "../QuestionsBlock";
import { SimulatorResults } from "../SimulatorResults";
import { SituationBlock } from "../SituationBlock";
import { buildDossierZip, zipFilename } from "../buildZip";
import { saveZip } from "../saveZip";
import { useDossierData } from "./useDossierData";
import styles from "./DossierSection.module.css";

export function DossierSection() {
  const d = useDossierData();
  const [busy, setBusy] = useState(false);
  const a = useAppStore(
    useShallow((s) => ({
      addCharge: s.addCharge, updateCharge: s.updateCharge, removeCharge: s.removeCharge, setGoals: s.setGoals,
      addQuestion: s.addQuestion, updateQuestion: s.updateQuestion, removeQuestion: s.removeQuestion,
    })),
  );
  const downloadZip = async () => {
    setBusy(true);
    try {
      await saveZip(zipFilename(d.model.today), buildDossierZip(d.csvInput));
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className={styles.doc} aria-labelledby="dossier-title">
      <header className={styles.head}>
        <h2 id="dossier-title" className={styles.title}>Dossier pour le RDV comptable</h2>
        <p className={styles.lede}>Un document à garder ou à envoyer : ta situation, ton chiffre d'affaires, les options de statut et tes questions. Tout reste dans ton navigateur et les montants sont des estimations à discuter avec ton comptable.</p>
        <DossierActions onPrint={() => window.print()} onDownloadZip={downloadZip} busy={busy} />
      </header>
      <SituationBlock lines={d.situation} />
      <CaTables rows={d.caRows} />
      <ChargesBlock proExpenses={d.proExpenses} charges={d.model.bascule.charges} defaultYear={d.currentYear} currentYear={d.currentYear} onAdd={a.addCharge} onChange={a.updateCharge} onRemove={a.removeCharge} />
      <SimulatorResults years={d.model.years} year={d.year} onYearChange={d.setYear} input={d.simulation?.input ?? null} results={d.simulation?.results ?? null} />
      <GoalsBlock goals={d.model.bascule.goals} onChange={a.setGoals} />
      <QuestionsBlock questions={d.model.bascule.questions} onAdd={a.addQuestion} onChange={a.updateQuestion} onRemove={a.removeQuestion} />
    </article>
  );
}
