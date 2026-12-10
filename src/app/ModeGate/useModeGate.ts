import { useEffect, useState } from "react";
import { probeInstance, rememberInstanceMode, resolveInitialMode } from "../../instance";
import type { GateState } from "./ModeGate.types";

const initialGate = (): GateState => {
  try {
    const mode = resolveInitialMode(window.localStorage);
    return mode === "unknown" ? { kind: "waiting" } : { kind: mode };
  } catch {
    return { kind: "waiting" };
  }
};

const remember = () => {
  try {
    rememberInstanceMode(window.localStorage);
  } catch {
    return;
  }
};

export function useModeGate(): GateState {
  const [gate, setGate] = useState<GateState>(initialGate);

  useEffect(() => {
    if (gate.kind !== "waiting") return;
    let cancelled = false;
    probeInstance()
      .catch(() => null)
      .then((info) => {
        if (cancelled) return;
        if (!info) return setGate({ kind: "local" });
        remember();
        setGate({ kind: "instance", info });
      });
    return () => { cancelled = true; };
  }, [gate.kind]);

  return gate;
}
