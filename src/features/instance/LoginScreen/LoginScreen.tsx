import { useId } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { useInstanceStatus } from "../../../instance";
import { invalidProps } from "../authFieldProps";
import { AuthShell } from "../AuthShell";
import styles from "./LoginScreen.module.css";
import { useLoginForm } from "./useLoginForm";

export function LoginScreen() {
  const passkeyAvailable = useInstanceStatus((s) => s.info?.passkeyAvailable ?? false);
  const { email, setEmail, password, setPassword, error, busy, submit, passkey } = useLoginForm();
  const uid = useId();
  const errorId = `${uid}-error`;
  const invalid = invalidProps(error !== null, errorId);

  return (
    <AuthShell title="Connexion">
      {passkeyAvailable && (
        <div className={styles.passkey}>
          <Button variant="primary" block disabled={busy} onClick={passkey}>Se connecter avec une passkey</Button>
        </div>
      )}
      <form className={styles.form} onSubmit={submit}>
        <Field label="E-mail" htmlFor={`${uid}-email`}>
          <input id={`${uid}-email`} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} {...invalid} />
        </Field>
        <Field label="Mot de passe" htmlFor={`${uid}-pw`}>
          <input id={`${uid}-pw`} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} {...invalid} />
        </Field>
        {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
        <Button type="submit" variant={passkeyAvailable ? "secondary" : "primary"} block disabled={busy}>Se connecter</Button>
      </form>
    </AuthShell>
  );
}
