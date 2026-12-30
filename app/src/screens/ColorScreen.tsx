import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import film from '../assets/hello.mp4';
import { EchoHello } from '../components/EchoLogo';
import { buzz, centerOf } from '../fx';
import { markThemeChosen, useTheme, visibleThemes, type ThemeId } from '../theme/useTheme';

/** Сколько идёт нарисованная заставка, прежде чем знак поднимется и откроется выбор цвета */
const DRAWN_MS = 3100;
/** Сколько готовый знак с названием стоит после ролика */
const MET_MS = 1500;
/** Дольше ролик не ждём: не успел загрузиться - показываем нарисованную заставку */
const WAIT_MS = 1500;
/** Сторона знака до увеличения и во сколько раз кадр ролика больше знака:
    с этими числами фигуры последнего кадра ложатся ровно на знак */
const MARK = 88;
const FRAME = 1.853;
/** Цвет фона в ролике. Браузеры показывают его чуть по-разному, поэтому берём
    из самого кадра: иначе вокруг фигур виден бледный квадрат */
function paper(el: HTMLVideoElement) {
  try {
    const dot = document.createElement('canvas');
    dot.width = dot.height = 1;
    const pen = dot.getContext('2d');
    if (!pen || !el.videoWidth) return undefined;
    pen.drawImage(el, el.videoWidth * 0.4, el.videoHeight * 0.06, el.videoWidth * 0.2, el.videoHeight * 0.06, 0, 0, 1, 1);
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    // Кадр ещё не готов - остаёмся на цвете из стилей
    return a === 255 && Math.min(r, g, b) > 200 ? `rgb(${r}, ${g}, ${b})` : undefined;
  } catch {
    return undefined;
  }
}
/** Человек попросил телефон поменьше двигать картинки: заставку не показываем */
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Первый экран при запуске. Начинается с заставки: двое встречаются посреди
 * экрана, потом знак поднимается на своё место, и под ним открывается выбор.
 * Заставка идёт при каждом открытии (дальше, без выбора цвета, см. Splash);
 * нажатие её пропускает.
 * Обычно заставка - короткий ролик без звука; если он не загрузился или телефон
 * не даёт его запустить, те же двое встречаются нарисованными (App.css). Раньше здесь был выбор «подросток или взрослый»,
 * но он ни на что не влиял: оба видели одно и то же. Теперь здесь выбор,
 * который чувствуется сразу: от нажатия расходится волна и красит всё
 * приложение. Слов почти нет нарочно: это первое касание, оно должно быть
 * игрой, а не анкетой.
 */
export function ColorScreen({ onDone, again = false }: { onDone: () => void; again?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [hello, setHello] = useState(() => !calm());
  const screen = useRef<HTMLDivElement>(null);
  const [drop, setDrop] = useState(0);
  const [way, setWay] = useState<'wait' | 'film' | 'draw'>('wait');
  const [met, setMet] = useState(false);
  const [withFilm] = useState(hello);
  const video = useRef<HTMLVideoElement>(null);
  const [frame, setFrame] = useState<CSSProperties>({});
  const [sheet, setSheet] = useState<string>();

  // Насколько опустить знак, чтобы на время заставки он встал ровно посередине
  useLayoutEffect(() => {
    if (!hello) return;
    const measure = () => {
      const app = screen.current?.closest('.app')?.getBoundingClientRect();
      const el = screen.current?.querySelector<HTMLElement>('.hello');
      const box = screen.current?.getBoundingClientRect();
      // offsetTop не зависит от самого сдвига, поэтому мерить можно и на ходу
      if (!app || !el || !box) return;
      const middle = app.top + app.height / 2;
      setDrop(middle - (box.top + el.offsetTop + el.offsetHeight / 2));
      const size = parseFloat(getComputedStyle(el).getPropertyValue('--hello-size')) || 1;
      const width = MARK * size * FRAME;
      setFrame({
        width,
        height: width,
        left: box.left + el.offsetLeft + el.offsetWidth / 2 - width / 2,
        top: middle + (MARK / 2 - el.offsetHeight / 2) * size - width / 2,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [hello]);

  // Ролик берём целиком и только потом запускаем, чтобы он не замер на середине
  useEffect(() => {
    const el = video.current;
    if (!withFilm || !el) return;
    let live = true;
    let url = '';
    const draw = () => {
      if (!live) return;
      live = false;
      el.pause();
      setWay('draw');
    };
    let timer = window.setTimeout(draw, WAIT_MS);
    fetch(film)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('нет ролика'))))
      .then((data) => {
        if (!live) return undefined;
        // Ролик уже здесь: на сам запуск даём отдельное время
        window.clearTimeout(timer);
        timer = window.setTimeout(draw, WAIT_MS);
        url = URL.createObjectURL(data);
        el.src = url;
        el.muted = true;
        return el.play();
      })
      .then(() => {
        if (!live) return;
        window.clearTimeout(timer);
        setSheet(paper(el));
        setWay('film');
      })
      .catch(draw);
    return () => {
      live = false;
      window.clearTimeout(timer);
      el.pause();
      if (url) URL.revokeObjectURL(url);
    };
  }, [withFilm]);

  // Если ролик остановили на полпути (свернули приложение), всё равно идём дальше
  useEffect(() => {
    if (way !== 'film' || met) return;
    // Заставку пропустили: ролик замирает и тает, название второй раз не появляется
    if (!hello) {
      video.current?.pause();
      return;
    }
    const timer = window.setTimeout(() => setMet(true), 4000);
    return () => window.clearTimeout(timer);
  }, [way, met, hello]);

  useEffect(() => {
    if (!hello) return;
    const end = () => setHello(false);
    const ms = way === 'draw' ? DRAWN_MS : met ? MET_MS : 0;
    const timer = ms ? window.setTimeout(end, ms) : 0;
    window.addEventListener('keydown', end);
    window.addEventListener('pointerdown', end);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', end);
      window.removeEventListener('pointerdown', end);
    };
  }, [hello, way, met]);

  // Цвет уже выбран: после встречи сразу открываем приложение
  useEffect(() => {
    if (again && !hello) onDone();
  }, [again, hello, onDone]);

  const pick = (id: ThemeId, el: HTMLElement) => {
    const origin = centerOf(el);
    buzz('select');
    // Кольца запускает сама смена темы, в правильный момент волны
    setTheme(id, origin);
  };

  return (
    <div
      ref={screen}
      className={`screen color-screen is-${way}${met ? ' is-met' : ''}${hello ? ' is-hello' : ''}${again ? ' is-again' : ''}`}
      style={{ '--drop': `${drop}px` } as CSSProperties}
    >
      <EchoHello />
      {withFilm && (
        <div className="hello-film" aria-hidden="true" style={{ background: sheet }}>
          <div className="hello-film__frame" style={frame}>
            <video ref={video} muted playsInline preload="auto" tabIndex={-1} onEnded={() => setMet(true)} />
          </div>
        </div>
      )}
      {!again && (
        <>
      <h1 className="color-screen__title">Твой цвет?</h1>

      <div className="color-grid" role="radiogroup" aria-label="Цвет приложения">
        {visibleThemes().map((t) => (
          <button
            key={t.id}
            role="radio"
            aria-checked={theme === t.id}
            aria-label={t.label}
            className={`color-dot${theme === t.id ? ' is-active' : ''}${t.id === 'day' ? ' color-dot--day' : ''}`}
            style={{ ['--swatch' as string]: t.swatch }}
            onClick={(e) => pick(t.id, e.currentTarget)}
          />
        ))}
      </div>

      <button
        className="btn btn--primary btn--wide"
        onClick={() => {
          markThemeChosen();
          buzz('tap');
          onDone();
        }}
      >
        Поехали
      </button>
        </>
      )}
    </div>
  );
}

/** Столько лист заставки тает над приложением (App.css, .hello-over) */
const LEAVE_MS = 500;

/**
 * Та же заставка для тех, кто уже выбрал цвет: лежит поверх приложения при
 * каждом открытии и тает, когда двое встретились. onLeave - лист начал таять.
 */
export function Splash({ onLeave, onDone }: { onLeave: () => void; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const leave = useCallback(() => {
    setLeaving(true);
    onLeave();
  }, [onLeave]);
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onDone, LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, onDone]);

  return (
    <div className={`hello-over${leaving ? ' is-leaving' : ''}`}>
      <div className="app is-desk">
        <div className="app__body">
          <ColorScreen again onDone={leave} />
        </div>
      </div>
    </div>
  );
}
