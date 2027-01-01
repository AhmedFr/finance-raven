import { MicroExitNotice } from "../../../components/MicroExitNotice";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { useMediaQuery } from "../../../hooks/useMediaQuery";
import { DESKTOP_NAV_QUERY } from "../../../app/navigation";
import { PageIntro } from "../../guide/PageIntro";
import { FxCases } from "../FxCases";
import { GoalList } from "../GoalList";
import { usePlanModel } from "../model";
import { MonthList } from "../MonthList";
import { MonthTable } from "../MonthTable";
import { PlanEmpty } from "../PlanEmpty";
import { PlanNotices } from "../PlanNotices";
import { PlanSummary } from "../PlanSummary";
import { YearSelect } from "../YearSelect";
import styles from "./PlanScreen.module.css";

export function PlanScreen() {
  const desktop = useMediaQuery(DESKTOP_NAV_QUERY);
  const { year, years, setYear, currentYear, plan, cases, quotes, currencies, caissesSetUp, microExitYear } = usePlanModel();
  return (
    <div className={styles.screen}>
      <ScreenHeader title="Plan de l'année" intro={<PageIntro id="plan" />}>
        <YearSelect years={years} value={year} onChange={setYear} />
      </ScreenHeader>
      {plan.empty ? (
        <PlanEmpty year={year} />
      ) : (
        <>
          <PlanSummary year={year} totals={plan.totals} suggestion={plan.suggestion} />
          {microExitYear !== null && <MicroExitNotice exitYear={microExitYear} currentYear={currentYear} />}
          <PlanNotices
            year={year}
            caissesSetUp={caissesSetUp}
            hasSplit={plan.hasSplit}
            rulePercent={plan.ruleReservePercent}
            suggestedPercent={year >= currentYear && microExitYear === null ? plan.suggestion?.percent ?? null : null}
          />
          {desktop ? (
            <MonthTable year={year} months={plan.months} totals={plan.totals} envelopes={plan.envelopes} hasSplit={plan.hasSplit} />
          ) : (
            <MonthList key={year} year={year} months={plan.months} envelopes={plan.envelopes} hasSplit={plan.hasSplit} />
          )}
          {plan.envelopes.length > 0 && (
            <p className={styles.note}>
              Le mois en cours et les mois à venir comptent aussi des encaissements pas encore reçus : un solde peut donc différer de celui de la page Caisses. Les impôts à payer plus tard et les dépenses payées avec tes caisses n'en sont pas déduits.
            </p>
          )}
          <div className={styles.extra}>
            <GoalList year={year} goals={plan.goals} />
            <FxCases cases={cases} quotes={quotes} currencies={currencies} />
          </div>
        </>
      )}
    </div>
  );
}
