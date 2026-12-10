import { useEffect, useState } from "react";
import { isApiError, listPasskeys, logout, registerPasskey, supportsPasskeys, useInstanceStatus } from "../../../instance";
import { describePasskeyError } from "../../instance/authErrors";
import { LOGOUT_FAILED_MESSAGE, LOGOUT_OFFLINE_MESSAGE } from "./InstanceSection.constants";

export function useInstanceSection() {
  const mode = useInstanceStatus((s) => s.mode);
  const user = useInstanceStatus((s) => s.user);
  const sync = useInstanceStatus((s) => s.sync);
  const passkeyAvailable = supportsPasskeys();
  const [passkeyCount, setPasskeyCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const active = mode === "instance";

  const refresh = () => listPasskeys().then((list) => setPasskeyCount(list.length), () => setPasskeyCount(null));

  useEffect(() => {
    if (!active) return;
    let alive = true;
    listPasskeys().then((list) => alive && setPasskeyCount(list.length), () => undefined);
    return () => { alive = false; };
  }, [active]);

  const add = async () => {
    setBusy(true);
    setError(null);
    try {
      await registerPasskey();
      await refresh();
    } catch (e) {
      setError(describePasskeyError(e));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setError(null);
    try {
      await logout();
    } catch (e) {
      setError(isApiError(e) && e.code === "network" ? LOGOUT_OFFLINE_MESSAGE : LOGOUT_FAILED_MESSAGE);
      setBusy(false);
    }
  };

  return { active, email: user?.email ?? null, sync, passkeyAvailable, passkeyCount, error, busy, add, signOut };
}
