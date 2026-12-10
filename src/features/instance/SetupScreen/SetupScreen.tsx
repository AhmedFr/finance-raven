import { useId } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { supportsPasskeys, useInstanceStatus } from "../../../instance";
import { invalidProps } from "../authFieldProps";
import { AuthShell } from "../AuthShell";
import { PasskeyOffer } from "../PasskeyOffer";
import { PASSWORD_HINT } from "./SetupScreen.constants";
import styles from "./SetupScreen.module.css";
import { useSetupFlow } from "./useSetupFlow";

export function SetupScreen() {
  const info = useInstanceStatus((s) => s.info);
  const { form, patch, step, error, busy, submit, finish } = useSetupFlow(supportsPasskeys());
  const uid = useId();
  const errorId = `${uid}-error`;
  const invalid = invalidProps(error !== null, errorId);

  if (step === "passkey") return <PasskeyOffer onDone={finish} />;
  return (
    <AuthShell title="Créer ton compte" lede="Ce compte protège les données de ton instance.">
      <form className={styles.form} onSubmit={submit}>
        <Field label="E-mail" htmlFor={`${uid}-email`}>
          <input id={`${uid}-email`} type="email" autoComplete="username" required value={form.email} onChange={(e) => patch({ email: e.target.value })} {...invalid} />
        </Field>
        <Field label="Mot de passe" htmlFor={`${uid}-pw`} hint={PASSWORD_HINT}>
          <input id={`${uid}-pw`} type="password" autoComplete="new-password" required value={form.password} onChange={(e) => patch({ password: e.target.value })} {...invalid} />
        </Field>
        <Field label="Confirme le mot de passe" htmlFor={`${uid}-confirm`}>
          <input id={`${uid}-confirm`} type="password" autoComplete="new-password" required value={form.confirm} onChange={(e) => patch({ confirm: e.target.value })} {...invalid} />
        </Field>
        {info?.setupTokenRequired && (
          <Field label="Code d'installation" htmlFor={`${uid}-token`}>
            <input id={`${uid}-token`} type="text" autoComplete="off" required value={form.token} onChange={(e) => patch({ token: e.target.value })} {...invalid} />
          </Field>
        )}
        {error && <p id={errorId} role="alert" className={styles.error}>{error}</p>}
        <Button type="submit" variant="primary" block disabled={busy}>Créer le compte</Button>
      </form>
    </AuthShell>
  );
}
