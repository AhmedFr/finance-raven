import { Navigate, Route, Routes } from "react-router";
import { AssetsScreen } from "../AssetsScreen";
import { PatrimoineScreen } from "../PatrimoineScreen";

export function PatrimoineRoutes() {
  return (
    <Routes>
      <Route index element={<PatrimoineScreen />} />
      <Route path="biens" element={<AssetsScreen />} />
      <Route path="*" element={<Navigate to="/patrimoine" replace />} />
    </Routes>
  );
}
