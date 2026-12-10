import { useState } from "react";
import { registerPasskey } from "../../../instance";
import { describePasskeyError } from "../authErrors";
import type { PasskeyOfferProps } from "./PasskeyOffer.types";

export function usePasskeyOffer({ onDone }: PasskeyOfferProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const add = async () => {
    setBusy(true);
    setError(null);
    try {
      await registerPasskey();
      await onDone();
    } catch (e) {
      setError(describePasskeyError(e));
    } finally {
      setBusy(false);
    }
  };

  return { error, busy, add, later: onDone };
}
