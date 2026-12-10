import { useMemo } from "react";
import { availableMoney, DASHBOARD_DEADLINE_DAYS } from "../../domain/dashboard";
import { buildChecks } from "../../domain/checks/checks";
import { missingStatements } from "../../domain/checks/missingStatements";
import { envelopeBalances, reserveEnvelope } from "../../domain/caisses";
import { useStatementsData } from "../../data/statements";
import { useInstanceStatus } from "../../instance";
import { useAppStore } from "../../store/appStore";
import { useDeadlines } from "../echeances/useDeadlines";
import { usePatrimoineModel } from "../patrimoine/model";
import { useHomeData } from "./useHomeData";

export function useDashboardModel() {
  const home = useHomeData();
  const patrimoine = usePatrimoineModel();
  const data = useStatementsData();
  const caisses = useAppStore((s) => s.caisses);
  const lastExportAt = useAppStore((s) => s.lastExportAt);
  const activities = useAppStore((s) => s.bascule.activities);
  const dataOnServer = useInstanceStatus((s) => s.mode === "instance");
  const { deadlines } = useDeadlines(DASHBOARD_DEADLINE_DAYS);
  const { ledger, year, today, reserve } = home;
  const { accounts, statements } = data;
  const { netWorth, loaded, error, unavailable, retry } = patrimoine;

  const available = useMemo(() => {
    const setUp = caisses.setupAt !== null;
    const reserveEnv = setUp ? reserveEnvelope(caisses.envelopes) : null;
    return availableMoney({
      accountsTotal: netWorth.accountsTotal,
      caissesSetUp: setUp,
      envelopeBalances: setUp ? envelopeBalances(caisses.envelopes, caisses.allocations) : {},
      reserveEnvelopeId: reserveEnv?.id ?? null,
      taxesDue: netWorth.taxesDue.total,
    });
  }, [caisses, netWorth]);

  const checks = useMemo(
    () => buildChecks({
      ledger, year, today, lastExportAt, activities, dataOnServer, reserve,
      missingStatements: loaded ? missingStatements(accounts, statements, today) : [],
    }),
    [ledger, year, today, lastExportAt, activities, dataOnServer, reserve, loaded, accounts, statements],
  );

  return { ...home, netWorth, loaded, error, unavailable, retry, available, deadlines, checks };
}
