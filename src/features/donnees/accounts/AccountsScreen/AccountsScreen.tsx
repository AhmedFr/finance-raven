import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../../../components/Button";
import { AccountRow } from "../AccountRow";
import { AccountSheet, type AccountSheetState } from "../AccountSheet";
import styles from "./AccountsScreen.module.css";
import { useAccountsModel } from "./useAccountsModel";

export function AccountsScreen() {
  const m = useAccountsModel();
  const [sheet, setSheet] = useState<AccountSheetState>({ mode: "closed" });
  return (
    <section className={styles.section} aria-label="Comptes">
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => setSheet({ mode: "new" })}><Plus size={18} aria-hidden="true" />Ajouter un compte</Button>
      </div>
      {m.status === "error" && <p role="alert" className={styles.error}>{m.error ?? "Impossible de charger tes comptes."}</p>}
      {m.status === "loading" && <p className={styles.hint}>Chargement de tes comptes.</p>}
      {m.status === "ready" && m.rows.length === 0 && (
        <div className={styles.empty}>
          <p>Aucun compte pour l'instant. Ajoute-en un, ou importe un relevé : le compte sera créé avec.</p>
          <Link to="/donnees/import" className={styles.link}>Importer un relevé</Link>
        </div>
      )}
      <div className={styles.list}>
        {m.rows.map((r) => (
          <AccountRow key={r.account.id} account={r.account} balance={r.balance} lastStatement={r.lastStatement} onOpen={() => setSheet({ mode: "edit", id: r.account.id })} />
        ))}
      </div>
      <AccountSheet state={sheet} onClose={() => setSheet({ mode: "closed" })} />
    </section>
  );
}
