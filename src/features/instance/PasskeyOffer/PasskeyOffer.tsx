import { Button } from "../../../components/Button";
import { AuthShell } from "../AuthShell";
import type { PasskeyOfferProps } from "./PasskeyOffer.types";
import styles from "./PasskeyOffer.module.css";
import { usePasskeyOffer } from "./usePasskeyOffer";

export function PasskeyOffer(props: PasskeyOfferProps) {
  const { error, busy, add, later } = usePasskeyOffer(props);
  return (
    <AuthShell title="Ajouter une passkey ?" lede="Connecte-toi ensuite avec ton empreinte, ton visage ou ta clé de sécurité, sans mot de passe.">
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button variant="primary" block disabled={busy} onClick={add}>Ajouter une passkey</Button>
        <Button block disabled={busy} onClick={later}>Plus tard</Button>
      </div>
    </AuthShell>
  );
}
