import { useRef, useState } from "react";
import { registerPasskey } from "../../../instance";
import { describePasskeyError, describeSetupError } from "../authErrors";
import type { PasskeyOfferProps } from "./PasskeyOffer.types";

export function usePasskeyOffer({ onDone }: PasskeyOfferProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);

  const run = async (register: boolean) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      if (register) {
        try {
          await registerPasskey();
        } catch (e) {
          return setError(describePasskeyError(e));
        }
      }
      try {
        await onDone();
      } catch (e) {
        setError(describeSetupError(e));
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  return { error, busy, add: () => run(true), later: () => run(false) };
}
