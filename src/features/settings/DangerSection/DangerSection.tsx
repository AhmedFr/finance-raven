import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { clearStatementsData } from "../../../data/statements/clearStatementsData";
import { useAppStore } from "../../../store/appStore";

const CLEAR_ERROR = "Impossible d'effacer tes relevés pour le moment. Réessaie.";

export function DangerSection() {
  const resetAll = useAppStore((s) => s.resetAll);
  const navigate = useNavigate();
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onClick = async () => {
    if (!armed) { setArmed(true); return; }
    try {
      await clearStatementsData();
    } catch {
      setError(CLEAR_ERROR);
      return;
    }
    resetAll();
    navigate("/decouvrir", { replace: true });
  };
  return (
    <Card icon={TriangleAlert} title="Zone sensible">
      <p>Efface toutes les données de cet appareil. Exporte une sauvegarde avant si tu veux les garder.</p>
      {error && <p role="alert">{error}</p>}
      <div><Button variant="danger" onClick={onClick}>{armed ? "Confirmer : tout effacer" : "Effacer toutes les données"}</Button></div>
    </Card>
  );
}
