import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { EcheancesScreen } from "../../features/echeances/EcheancesScreen";
import { EntriesScreen } from "../../features/entries/EntriesScreen";
import { ExpensesScreen } from "../../features/expenses/ExpensesScreen";
import { NotificationsScreen } from "../../features/notifications/NotificationsScreen";
import { HomeScreen } from "../../features/home/HomeScreen";
import { OnboardingScreen } from "../../features/onboarding/OnboardingScreen";
import { SettingsScreen } from "../../features/settings/SettingsScreen";
import { TaxesScreen } from "../../features/taxes/TaxesScreen";
import { UpdatePrompt } from "../../pwa/UpdatePrompt";
import { AppLayout } from "../AppLayout";
import { RequireOnboarded } from "../RequireOnboarded";

// Lazy, so the figure engine only loads for visitors who have not set up yet.
const LandingScreen = lazy(() => import("../../features/landing/LandingScreen").then((m) => ({ default: m.LandingScreen })));
const BasculeRoutes = lazy(() => import("../../features/bascule/BasculeRoutes").then((m) => ({ default: m.BasculeRoutes })));
const DonneesRoutes = lazy(() => import("../../features/donnees/DonneesRoutes").then((m) => ({ default: m.DonneesRoutes })));
const PatrimoineRoutes = lazy(() => import("../../features/patrimoine/PatrimoineRoutes").then((m) => ({ default: m.PatrimoineRoutes })));
const CaissesRoutes = lazy(() => import("../../features/caisses/CaissesRoutes").then((m) => ({ default: m.CaissesRoutes })));
const BudgetRoutes = lazy(() => import("../../features/budget/BudgetRoutes").then((m) => ({ default: m.BudgetRoutes })));
const PlanScreen = lazy(() => import("../../features/plan/PlanScreen").then((m) => ({ default: m.PlanScreen })));
const ControleRoutes = lazy(() => import("../../features/controle/ControleRoutes").then((m) => ({ default: m.ControleRoutes })));

export function App() {
  return (
    <>
    <Routes>
      <Route path="/decouvrir" element={<Suspense fallback={null}><LandingScreen /></Suspense>} />
      <Route path="/bienvenue" element={<OnboardingScreen />} />
      <Route element={<RequireOnboarded />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeScreen />} />
          <Route path="encaissements" element={<EntriesScreen />} />
          <Route path="depenses" element={<ExpensesScreen />} />
          <Route path="impots" element={<TaxesScreen />} />
          <Route path="bascule/*" element={<Suspense fallback={null}><BasculeRoutes /></Suspense>} />
          <Route path="donnees/*" element={<Suspense fallback={null}><DonneesRoutes /></Suspense>} />
          <Route path="caisses/*" element={<Suspense fallback={null}><CaissesRoutes /></Suspense>} />
          <Route path="budget/*" element={<Suspense fallback={null}><BudgetRoutes /></Suspense>} />
          <Route path="patrimoine/*" element={<Suspense fallback={null}><PatrimoineRoutes /></Suspense>} />
          <Route path="echeances" element={<EcheancesScreen />} />
          <Route path="plan" element={<Suspense fallback={null}><PlanScreen /></Suspense>} />
          <Route path="controle/*" element={<Suspense fallback={null}><ControleRoutes /></Suspense>} />
          <Route path="reglages" element={<SettingsScreen />} />
          <Route path="reglages/notifications" element={<NotificationsScreen />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <UpdatePrompt />
    </>
  );
}
