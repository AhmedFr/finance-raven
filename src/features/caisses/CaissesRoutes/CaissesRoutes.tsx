import { Navigate, Route, Routes } from "react-router";
import { CaissesScreen } from "../CaissesScreen";
import { EnvelopeScreen } from "../EnvelopeScreen";
import { SplitRuleScreen } from "../SplitRuleScreen";

export function CaissesRoutes() {
  return (
    <Routes>
      <Route index element={<CaissesScreen />} />
      <Route path="regle" element={<SplitRuleScreen />} />
      <Route path=":envelopeId" element={<EnvelopeScreen />} />
      <Route path="*" element={<Navigate to="/caisses" replace />} />
    </Routes>
  );
}
