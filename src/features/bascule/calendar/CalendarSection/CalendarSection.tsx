import { useAppStore } from "../../../../store/appStore";
import { ProjectionSection } from "../../projection/ProjectionSection";
import { useBasculeModel } from "../../useBasculeModel";
import { ExitFrise } from "../ExitFrise";
import { ExitSummary } from "../ExitSummary";
import { KeyDatesCard } from "../KeyDatesCard";
import styles from "./CalendarSection.module.css";

export function CalendarSection() {
  const model = useBasculeModel();
  const setMeetingDate = useAppStore((s) => s.setAccountantMeetingDate);
  const { calendar, bascule } = model;
  const horizonYear = model.years[model.years.length - 1];
  return (
    <div className={styles.section}>
      <ExitSummary exitDate={calendar.exitDate} basis={calendar.exitBasis} horizonYear={horizonYear} />
      <ExitFrise years={calendar.years} />
      <div className={styles.grid}>
        <ProjectionSection sources={model.sources} projections={bascule.projections} receipts={model.receipts} today={model.today} />
        <KeyDatesCard keyDates={calendar.keyDates} meetingDate={bascule.accountantMeetingDate} onMeetingDateChange={setMeetingDate} />
      </div>
    </div>
  );
}
