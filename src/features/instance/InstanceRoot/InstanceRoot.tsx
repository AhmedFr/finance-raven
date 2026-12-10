import { Button } from "../../../components/Button";
import { useInstanceStatus } from "../../../instance";
import { AuthShell } from "../AuthShell";
import { InstanceLoading } from "../InstanceLoading";
import { InstanceNotice } from "../InstanceNotice";
import { LoginScreen } from "../LoginScreen";
import { SetupScreen } from "../SetupScreen";
import { SyncBanner } from "../SyncBanner";
import type { InstanceRootProps } from "./InstanceRoot.types";
import { useInstanceBoot } from "./useInstanceBoot";

export function InstanceRoot({ children, info }: InstanceRootProps) {
  const phase = useInstanceStatus((s) => s.phase);
  const failed = useInstanceBoot(info);

  if (failed) {
    return (
      <AuthShell title="Démarrage impossible" lede="Ton instance n'a pas pu démarrer.">
        <Button variant="primary" block onClick={() => window.location.reload()}>Recharger</Button>
      </AuthShell>
    );
  }
  if (phase === "setup") return <SetupScreen />;
  if (phase === "login") return <><LoginScreen /><InstanceNotice /></>;
  if (phase !== "ready") return <InstanceLoading />;
  return (
    <>
      <SyncBanner />
      {children}
      <InstanceNotice />
    </>
  );
}
