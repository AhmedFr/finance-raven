import { LogOut } from "lucide-react";
import { useInstanceStatus } from "../../../instance";
import { Toast } from "../../Toast";
import { Tooltip } from "../../Tooltip";
import type { SidebarAccountProps } from "./SidebarAccount.types";
import { useSignOut } from "./useSignOut";
import styles from "./SidebarAccount.module.css";

export function SidebarAccount({ collapsed }: SidebarAccountProps) {
  const mode = useInstanceStatus((s) => s.mode);
  const email = useInstanceStatus((s) => s.user?.email ?? null);
  const { error, signOut, dismiss } = useSignOut();
  if (mode !== "instance") return null;
  return (
    <div className={styles.account}>
      {!collapsed && (
        <>
          <span className={styles.avatar} aria-hidden="true">{(email ?? "?").charAt(0).toUpperCase()}</span>
          <span className={styles.email}>{email}</span>
        </>
      )}
      <Tooltip label="Se déconnecter" disabled={!collapsed}>
        <button type="button" className={styles.logout} aria-label="Se déconnecter" onClick={signOut}>
          <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </Tooltip>
      {error && <Toast message={error} onClose={dismiss} />}
    </div>
  );
}
