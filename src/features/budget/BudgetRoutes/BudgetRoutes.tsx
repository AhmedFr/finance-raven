import { Navigate, Route, Routes } from "react-router";
import { BudgetLayout } from "./BudgetLayout";
import { BudgetMonthScreen } from "../month/BudgetMonthScreen";
import { CategoriesScreen } from "../categories/CategoriesScreen";
import { DebtsScreen } from "../debts/DebtsScreen";

export function BudgetRoutes() {
  return (
    <Routes>
      <Route element={<BudgetLayout />}>
        <Route index element={<BudgetMonthScreen />} />
        <Route path="categories" element={<CategoriesScreen />} />
        <Route path="dettes" element={<DebtsScreen />} />
        <Route path="*" element={<Navigate to="/budget" replace />} />
      </Route>
    </Routes>
  );
}
