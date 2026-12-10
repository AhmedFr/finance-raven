import { useEffect, useRef } from "react";
import type { AuthShellProps } from "./AuthShell.types";
import styles from "./AuthShell.module.css";

export function AuthShell({ title, lede, focusKey = null, children }: AuthShellProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [title, focusKey]);

  return (
    <main className={styles.main}>
      <section className={styles.panel}>
        <p className={styles.brand}>finance-raven</p>
        <h1 ref={heading} tabIndex={-1} className={styles.title}>{title}</h1>
        {lede && <p className={styles.lede}>{lede}</p>}
        {children}
      </section>
    </main>
  );
}
