import { Navigate, Route, Routes } from "react-router";
import { ActivitiesSection } from "../activities/ActivitiesSection";
import { BasculeScreen } from "../BasculeScreen";
import { CalendarSection } from "../calendar/CalendarSection";
import { DossierSection } from "../dossier/DossierSection";
import { SimulatorSection } from "../simulator/SimulatorSection";

export function BasculeRoutes() {
  return (
    <Routes>
      <Route element={<BasculeScreen />}>
        <Route index element={<Navigate to="/bascule/calendrier" replace />} />
        <Route path="calendrier" element={<CalendarSection />} />
        <Route path="simulateur" element={<SimulatorSection />} />
        <Route path="activites" element={<ActivitiesSection />} />
        <Route path="dossier" element={<DossierSection />} />
        <Route path="*" element={<Navigate to="/bascule/calendrier" replace />} />
      </Route>
    </Routes>
  );
}
