export const RETRY_DELAYS_MS = [5000, 10000, 30000, 60000];

export function createOfflineRecovery(retry: () => void) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let step = 0;

  const clear = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };

  return {
    start(): void {
      if (timer !== null) return;
      const delay = RETRY_DELAYS_MS[Math.min(step, RETRY_DELAYS_MS.length - 1)];
      step += 1;
      timer = setTimeout(() => {
        timer = null;
        retry();
      }, delay);
    },
    stop(): void {
      clear();
      step = 0;
    },
  };
}
