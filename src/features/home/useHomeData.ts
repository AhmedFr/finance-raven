import { useMemo } from "react";
import { envelopeBalances, reserveEnvelope, reserveStatus } from "../../domain/caisses";
import { yearOf } from "../../domain/dates/dates";
import { buildChecks } from "../../domain/checks/checks";
import { keepAside, monthlySeries } from "../../domain/summary/summary";
import { microCap } from "../../domain/thresholds/thresholds";
import { periodStatus } from "../../domain/urssaf/urssaf";
import { useLedger } from "../../hooks/useLedger";
import { useSelectedYear } from "../../hooks/useSelectedYear";
import { useInstanceStatus } from "../../instance";
import { useAppStore } from "../../store/appStore";

export function useHomeData() {
  const ledger = useLedger();
  const paid = useAppStore((s) => s.paid);
  const lastExportAt = useAppStore((s) => s.lastExportAt);
  const activities = useAppStore((s) => s.bascule.activities);
  const caisses = useAppStore((s) => s.caisses);
  const dataOnServer = useInstanceStatus((s) => s.mode === "instance");
  const { year, years, setYear, today } = useSelectedYear();

  const derived = useMemo(() => {
    const stats = ledger.yearStats(year);
    const netReceived = stats.entries
      .filter((e) => e.status === "recu")
      .reduce((sum, e) => sum + ledger.entryCalc(e).net, 0);
    const keep = keepAside(ledger, paid, years, yearOf(today));
    const reserveEnv = caisses.setupAt !== null ? reserveEnvelope(caisses.envelopes) : null;
    const reserve = reserveEnv
      ? reserveStatus(envelopeBalances(caisses.envelopes, caisses.allocations)[reserveEnv.id] ?? 0, keep.total, reserveEnv.id)
      : null;
    return {
      stats,
      netReceived,
      keep,
      nextDueStatus: keep.nextDue ? periodStatus(keep.nextDue, paid.urssaf, today) : null,
      cap: microCap(year, ledger.profile),
      isCreationYear: year === yearOf(ledger.profile.creationDate),
      series: monthlySeries(ledger, year),
      checks: buildChecks({ ledger, year, today, lastExportAt, activities, dataOnServer, reserve }),
    };
  }, [ledger, paid, years, year, today, lastExportAt, activities, dataOnServer, caisses]);

  return { ...derived, year, years, setYear, profile: ledger.profile };
}
