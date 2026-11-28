import { useEffect, useRef, useState } from 'react';
import { useDialog } from '../components/useDialog';
import { restEnabled, useRestReminder } from './useRestReminder';

/** Подключается один раз в main.tsx, поэтому работает на всех экранах, в том числе в играх */
export function RestReminder() {
  const [enabled, setEnabled] = useState(restEnabled);
  useEffect(() => {
    const sync = () => setEnabled(restEnabled());
    window.addEventListener('echo-rest-changed', sync);
    return () => window.removeEventListener('echo-rest-changed', sync);
  }, []);
  const { due, snooze, rested } = useRestReminder(enabled);
  return due ? <RestNote onSnooze={snooze} onRested={rested} /> : null;
}

/**
 * Спокойная плашка снизу, без упрёка. Закрывается Esc или кнопкой
 * «Ещё немного», так что ребёнок ничем не заперт.
 */
export function RestNote({ onSnooze, onRested }: { onSnooze: () => void; onRested: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onSnooze);
  return (
    <div className="rest-note" ref={ref} role="dialog" aria-labelledby="rest-note-title">
      <h2 className="rest-note__title" id="rest-note-title">
        Ты уже 30 минут с нами
      </h2>
      <p className="rest-note__text">
        Самое время отдохнуть: выпей воды, посмотри вдаль, разомни плечи. Мы никуда не денемся.
      </p>
      <div className="rest-note__actions">
        <button className="btn btn--primary" onClick={onRested}>
          Пойду отдохну
        </button>
        <button className="btn" onClick={onSnooze}>
          Ещё немного
        </button>
      </div>
    </div>
  );
}
