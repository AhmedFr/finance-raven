import { useAppStore } from "../../../store/appStore";
import { CaissesIntro } from "../CaissesIntro";
import { CaissesSummary } from "../CaissesSummary";

export function CaissesCard() {
  const setUp = useAppStore((s) => s.caisses.setupAt !== null);
  return setUp ? <CaissesSummary /> : <CaissesIntro />;
}
