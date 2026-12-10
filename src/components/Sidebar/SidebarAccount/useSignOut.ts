import { useState } from "react";
import { isApiError, logout } from "../../../instance";
import { LOGOUT_FAILED_MESSAGE, LOGOUT_OFFLINE_MESSAGE } from "../../../features/settings/InstanceSection/InstanceSection.constants";

export function useSignOut() {
  const [error, setError] = useState<string | null>(null);
  const signOut = async () => {
    setError(null);
    try {
      await logout();
    } catch (e) {
      setError(isApiError(e) && e.code === "network" ? LOGOUT_OFFLINE_MESSAGE : LOGOUT_FAILED_MESSAGE);
    }
  };
  return { error, signOut, dismiss: () => setError(null) };
}
