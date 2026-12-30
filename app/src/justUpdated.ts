/**
 * Когда выходит новая версия, приложение само перезагружается через пару секунд
 * после открытия. Отмечаем это, чтобы заставка не сыграла два раза подряд.
 */
const KEY = 'echo.updated';

export function reloadUpdated() {
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // память закрыта: заставка просто покажется ещё раз
  }
  window.location.reload();
}

function read() {
  try {
    const at = Number(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return at > 0 && Date.now() - at < 15000;
  } catch {
    return false;
  }
}

/** Страница только что перезагрузилась сама из-за новой версии */
export const JUST_UPDATED = read();
