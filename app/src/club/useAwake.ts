import { useEffect } from 'react';

/** Экран не гаснет, пока идёт игра или встреча. Где браузер так не умеет, просто ничего не происходит. */
export function useAwake() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    let off = false;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (off) void next.release();
        else lock = next;
      } catch {
        // нет поддержки или телефон экономит заряд
      }
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      off = true;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release().catch(() => undefined);
    };
  }, []);
}
