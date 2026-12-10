import { useId } from "react";
import { Field } from "../../../components/Field";
import { Toggle } from "../../../components/Toggle";
import { EMAIL_HINT, NO_SMTP_HINT } from "./EmailSection.constants";
import styles from "./EmailSection.module.css";
import type { EmailSectionProps } from "./EmailSection.types";

export function EmailSection({ prefs, server, onChange }: EmailSectionProps) {
  const id = useId();
  const enabled = prefs.channels.email;
  return (
    <section className={styles.group} aria-label="E-mail">
      <h3 className={styles.title}>E-mail</h3>
      <Toggle
        label="E-mail"
        hint={server.emailAvailable ? EMAIL_HINT : NO_SMTP_HINT}
        checked={enabled}
        onChange={(checked) => server.emailAvailable && onChange((current) => ({ channels: { ...current.channels, email: checked } }))}
      />
      {enabled && (
        <Field label="Adresse e-mail" htmlFor={id} hint="Laisse vide pour utiliser l'e-mail de ton compte.">
          <input
            id={id}
            type="email"
            autoComplete="email"
            placeholder={server.ownerEmail}
            value={prefs.email ?? ""}
            onChange={(e) => onChange({ email: e.target.value.trim() === "" ? null : e.target.value.trim() })}
          />
        </Field>
      )}
    </section>
  );
}
