import { useInstanceStatus } from "../../../instance";
import { SidebarTrigger } from "../SidebarTrigger";
import type { SidebarHeaderProps } from "./SidebarHeader.types";
import { INSTANCE_MODE_LABEL, LOCAL_LINE, SYNC_LINE } from "./SidebarHeader.constants";
import styles from "./SidebarHeader.module.css";

export function SidebarHeader(props: SidebarHeaderProps) {
  const mode = useInstanceStatus((s) => s.mode);
  const sync = useInstanceStatus((s) => s.sync);
  const line = SYNC_LINE[sync];
  return (
    <header className={styles.header}>
      {!props.collapsed && (
        <>
          <span className={styles.mark} aria-hidden="true">fr</span>
          <div className={styles.text}>
            <p className={styles.name}>finance-raven</p>
            <p className={styles.mode}>
              {mode === "instance" ? (
                <>
                  <span>{INSTANCE_MODE_LABEL}</span>
                  <span className={styles.dot} data-tone={line.tone} aria-hidden="true" />
                  <span>{line.label}</span>
                </>
              ) : (
                <>
                  <span>{LOCAL_LINE.mode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{LOCAL_LINE.detail}</span>
                </>
              )}
            </p>
          </div>
        </>
      )}
      <SidebarTrigger {...props} />
    </header>
  );
}
