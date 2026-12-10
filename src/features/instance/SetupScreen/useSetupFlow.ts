import { useState, type FormEvent } from "react";
import { finishSetup, submitSetup } from "../../../instance";
import { PASSWORD_MIN_LENGTH } from "../../../instance/api/contract";
import { describeSetupError, PASSWORD_MISMATCH_MESSAGE, PASSWORD_TOO_SHORT_MESSAGE } from "../authErrors";
import type { SetupFormState, SetupStep } from "./SetupScreen.types";

export function useSetupFlow(canAddPasskey: boolean) {
  const [form, setForm] = useState<SetupFormState>({ email: "", password: "", confirm: "", token: "" });
  const [step, setStep] = useState<SetupStep>("account");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const patch = (next: Partial<SetupFormState>) => setForm((current) => ({ ...current, ...next }));

  const finish = async () => {
    try {
      await finishSetup();
    } catch (e) {
      setError(describeSetupError(e));
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (form.password.length < PASSWORD_MIN_LENGTH) return setError(PASSWORD_TOO_SHORT_MESSAGE);
    if (form.password !== form.confirm) return setError(PASSWORD_MISMATCH_MESSAGE);
    setError(null);
    setBusy(true);
    try {
      await submitSetup({ email: form.email, password: form.password, ...(form.token ? { setupToken: form.token } : {}) });
      if (canAddPasskey) setStep("passkey");
      else await finish();
    } catch (e) {
      setError(describeSetupError(e));
    } finally {
      setBusy(false);
    }
  };

  return { form, patch, step, error, busy, submit, finish };
}
