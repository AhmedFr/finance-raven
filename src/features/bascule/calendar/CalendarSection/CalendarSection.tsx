import { useAppStore } from "../../../../store/appStore";
import { ProjectionSection } from "../../projection/ProjectionSection";
import { useBasculeModel } from "../../useBasculeModel";
import { ExitFrise } from "../ExitFrise";
import { ExitSummary } from "../ExitSummary";
import { FxCasesCard } from "../FxCasesCard";
import { KeyDatesCard } from "../KeyDatesCard";
import styles from "./CalendarSection.module.css";

export function CalendarSection() {
  const model = useBasculeModel();
  const setMeetingDate = useAppStore((s) => s.setAccountantMeetingDate);
  const { calendar, bascule } = model;
  const horizonYear = model.years[model.years.length - 1];
  return (
    <div className={styles.section}>
      <ExitSummary exitDate={calendar.exitDate} basis={calendar.exitBasis} horizonYear={horizonYear} today={model.today} />
      <ExitFrise years={calendar.years} />
      <FxCasesCard cases={model.cases} currencies={model.foreignCurrencies} today={model.today} />
      <div className={styles.grid}>
        <ProjectionSection sources={model.sources} projections={bascule.projections} receipts={model.receipts} today={model.today} quotes={model.quotes} currencies={model.foreignCurrencies} />
        <KeyDatesCard keyDates={calendar.keyDates} meetingDate={bascule.accountantMeetingDate} onMeetingDateChange={setMeetingDate} />
      </div>
    </div>
  );
}
