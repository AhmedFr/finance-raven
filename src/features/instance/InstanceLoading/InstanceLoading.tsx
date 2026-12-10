import styles from "./InstanceLoading.module.css";

export function InstanceLoading() {
  return (
    <main className={styles.main} aria-busy="true">
      <p className={styles.text}>Chargement de ton instance…</p>
    </main>
  );
}
