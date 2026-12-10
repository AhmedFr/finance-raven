import { useState, type FormEvent } from "react";
import { loginWithPasskey, submitLogin } from "../../../instance";
import { describeLoginError } from "../authErrors";

export function useLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>, kind: "password" | "passkey") => {
    setError(null);
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(describeLoginError(e, kind));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    return run(() => submitLogin({ email, password }), "password");
  };
  const passkey = () => run(loginWithPasskey, "passkey");

  return { email, setEmail, password, setPassword, error, busy, submit, passkey };
}
