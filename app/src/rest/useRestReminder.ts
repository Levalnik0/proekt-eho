import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Мягкое напоминание об отдыхе. Считаем только время, пока приложение
 * открыто на экране. Если человек отошёл больше чем на 5 минут, отсчёт
 * начинается заново: он уже отдохнул. Всё хранится в этом телефоне,
 * никуда не отправляется.
 */
const KEY_ON = 'echo.rest.on';
const KEY_STATE = 'echo.rest.state';
export const REST_AFTER_SEC = 30 * 60;
export const REST_SNOOZE_SEC = 15 * 60;
const AWAY_RESET_MS = 5 * 60 * 1000;

type State = { sec: number; due: number; seen: number };

function read(): State {
  const fresh: State = { sec: 0, due: REST_AFTER_SEC, seen: Date.now() };
  try {
    const raw = localStorage.getItem(KEY_STATE);
    if (!raw) return fresh;
    const s = JSON.parse(raw) as Partial<State>;
    if (
      typeof s.sec !== 'number' ||
      typeof s.due !== 'number' ||
      typeof s.seen !== 'number' ||
      Date.now() - s.seen > AWAY_RESET_MS
    )
      return fresh;
    return { sec: s.sec, due: s.due, seen: s.seen };
  } catch {
    return fresh;
  }
}

function write(s: State) {
  try {
    localStorage.setItem(KEY_STATE, JSON.stringify(s));
  } catch {
    // приватный режим: считаем только до закрытия вкладки
  }
}

export function restEnabled(): boolean {
  try {
    return localStorage.getItem(KEY_ON) !== '0';
  } catch {
    return true;
  }
}

export function setRestEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY_ON, on ? '1' : '0');
    if (!on) localStorage.removeItem(KEY_STATE);
  } catch {
    // не страшно
  }
  window.dispatchEvent(new Event('echo-rest-changed'));
}

/** Возвращает, пора ли показать напоминание, и два действия на кнопки */
export function useRestReminder(enabled: boolean) {
  const state = useRef<State>(read());
  const [due, setDue] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setDue(false);
      return;
    }
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      const s = state.current;
      s.sec += 1;
      s.seen = Date.now();
      if (s.sec >= s.due) setDue(true);
      if (s.sec % 10 === 0) write(s);
    };
    const onVisibility = () => {
      const s = state.current;
      if (document.visibilityState === 'hidden') {
        s.seen = Date.now();
        write(s);
      } else if (Date.now() - s.seen > AWAY_RESET_MS) {
        state.current = { sec: 0, due: REST_AFTER_SEC, seen: Date.now() };
        setDue(false);
      }
    };
    const id = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  /** «Ещё немного»: напомним снова через 15 минут */
  const snooze = useCallback(() => {
    const s = state.current;
    s.due = s.sec + REST_SNOOZE_SEC;
    write(s);
    setDue(false);
  }, []);

  /** «Пойду отдохну»: отсчёт с нуля */
  const rested = useCallback(() => {
    state.current = { sec: 0, due: REST_AFTER_SEC, seen: Date.now() };
    write(state.current);
    setDue(false);
  }, []);

  return { due, snooze, rested };
}
