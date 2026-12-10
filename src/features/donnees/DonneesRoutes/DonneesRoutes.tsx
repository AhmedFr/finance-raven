import { Navigate, Route, Routes } from "react-router";
import { AccountsScreen } from "../accounts/AccountsScreen";
import { DonneesScreen } from "../DonneesScreen";
import { ImportScreen } from "../import/ImportScreen";
import { TransactionsScreen } from "../transactions/TransactionsScreen";

export function DonneesRoutes() {
  return (
    <Routes>
      <Route element={<DonneesScreen />}>
        <Route index element={<Navigate to="/donnees/comptes" replace />} />
        <Route path="comptes" element={<AccountsScreen />} />
        <Route path="import" element={<ImportScreen />} />
        <Route path="transactions" element={<TransactionsScreen />} />
        <Route path="*" element={<Navigate to="/donnees/comptes" replace />} />
      </Route>
    </Routes>
  );
}
