import { useEffect, useRef, useState } from "react";
import { probeInstance, startInstance } from "../../../instance";
import type { InstanceInfo } from "../../../instance/api/contract";

export function useInstanceBoot(info: InstanceInfo | null | undefined) {
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const known = info === undefined ? probeInstance() : Promise.resolve(info);
    known.then(startInstance).catch(() => setFailed(true));
  }, [info]);

  return failed;
}
