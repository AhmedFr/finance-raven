import { Navigate, Route, Routes } from "react-router";
import { ControleScreen } from "../ControleScreen";
import { DeclarationsScreen } from "../declarations/DeclarationsScreen";
import { JournalScreen } from "../journal/JournalScreen";
import { ControleLayout } from "./ControleLayout";

export function ControleRoutes() {
  return (
    <Routes>
      <Route element={<ControleLayout />}>
        <Route index element={<ControleScreen />} />
        <Route path="declarations" element={<DeclarationsScreen />} />
        <Route path="journal" element={<JournalScreen />} />
        <Route path="*" element={<Navigate to="/controle" replace />} />
      </Route>
    </Routes>
  );
}
