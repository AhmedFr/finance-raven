import { useCallback, useEffect, useState } from "react";
import { NOTICE_MS } from "./BudgetMonthScreen.constants";

export function useNotice() {
  const [notice, setNotice] = useState<string | null>(null);
  const dismiss = useCallback(() => setNotice(null), []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismiss, NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, dismiss]);
  return { notice, show: setNotice, dismiss };
}
