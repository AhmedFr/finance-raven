import { useNavigate } from "react-router";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { useToday } from "../../../hooks/useToday";
import { useAppStore } from "../../../store/appStore";
import { CaissesOverview } from "../CaissesOverview";
import { CaissesSetupCard } from "../CaissesSetupCard";

export function CaissesScreen() {
  const setUp = useAppStore((s) => s.caisses.setupAt !== null);
  const setupCaisses = useAppStore((s) => s.setupCaisses);
  const today = useToday();
  const navigate = useNavigate();
  const create = () => {
    setupCaisses(today);
    navigate("/caisses/regle");
  };
  return (
    <>
      <ScreenHeader eyebrow="Une caisse est une affectation, pas un compte" title="Caisses" intro={<PageIntro id="caisses" />} />
      {setUp ? <CaissesOverview /> : <CaissesSetupCard onSetup={create} />}
    </>
  );
}
