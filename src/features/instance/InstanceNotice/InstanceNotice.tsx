import { Toast } from "../../../components/Toast";
import { dismissNotice, useInstanceStatus } from "../../../instance";

export function InstanceNotice() {
  const notice = useInstanceStatus((s) => s.notice);
  if (!notice) return null;
  const reload = notice.kind === "schema_mismatch";
  return (
    <Toast
      message={notice.message}
      actionLabel={reload ? "Recharger" : undefined}
      onAction={reload ? () => window.location.reload() : undefined}
      onClose={dismissNotice}
    />
  );
}
