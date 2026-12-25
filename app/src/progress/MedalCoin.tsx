import { useEffect, useMemo, useRef, type CSSProperties, type PointerEvent } from 'react';
import { appRect } from '../fx';
import { MEDAL_EDGE } from './medalEdges';
import type { MedalShape } from './medalGlyphs';
import { medalLook } from './MedalIcon';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Ребро: сплошная стенка из коротких дощечек, поставленных по контуру.
 * Сбоку видно цельный бок, без щелей. Верх светлее, низ темнее.
 */
function edgeOf(shape: MedalShape) {
  const p = MEDAL_EDGE[shape];
  const walls: CSSProperties[] = [];
  for (let i = 0; i < p.length; i += 2) {
    const [x, y, x2, y2] = [p[i], p[i + 1], p[(i + 2) % p.length], p[(i + 3) % p.length]];
    const length = Math.hypot(x2 - x, y2 - y);
    const turn = Math.atan2(y2 - y, x2 - x);
    // Чуть длиннее, чем надо: соседние дощечки заходят друг на друга
    walls.push({
      width: `${((length + 6) / 1000).toFixed(4)}em`,
      transform: `translate(-50%, -50%) translate(${((x + x2) / 2000).toFixed(4)}em, ${((y + y2) / 2000).toFixed(4)}em) rotate(${turn.toFixed(4)}rad) rotateX(90deg)`,
      '--light': `${Math.round(50 + 50 * Math.cos(turn))}%`,
      // То же число долей: по нему ребро красят старые браузеры
      '--lum': (0.5 + 0.5 * Math.cos(turn)).toFixed(2),
    } as CSSProperties);
  }
  return walls;
}

const easeOut = (p: number) => 1 - (1 - p) ** 3;
/** Чуть перелетает место и мягко садится */
const settle = (p: number) => 1 + 2.1 * (p - 1) ** 3 + 1.1 * (p - 1) ** 2;

type Enter = 'party' | 'turn' | 'none';
/** Откуда медаль приходит: поворот, градусы, и сколько это длится, мс */
const ENTER: Record<Enter, { from: number; ms: number }> = {
  party: { from: -540, ms: 1700 },
  turn: { from: -180, ms: 1000 },
  none: { from: 0, ms: 0 },
};

/**
 * Медаль, которую можно покрутить пальцем: лицо, оборот и ребро.
 * Отпустили - доворачивается до ближайшей стороны. Блик зависит только от
 * поворота, сам по себе не бегает и не вспыхивает.
 */
export function MedalCoin({ badgeId, enter = 'none' }: { badgeId: string; enter?: Enter }) {
  const look = medalLook(badgeId);
  const edge = useMemo(() => edgeOf(look.shape), [look.shape]);
  const root = useRef<HTMLDivElement>(null);
  const m = useRef({ angle: 0, speed: 0, tilt: 0, goal: 0, raf: 0, drag: false, x: 0, y: 0, at: 0, entering: false });

  const draw = () => {
    const el = root.current;
    if (!el) return;
    const s = m.current;
    el.style.setProperty('--turn', `${s.angle.toFixed(2)}deg`);
    el.style.setProperty('--tilt', `${s.tilt.toFixed(2)}deg`);
    // Блик проходит медаль, пока она поворачивается от лица до ребра.
    // Стоит ровно - блика нет, рисунок виден чисто
    const side = ((s.angle % 90) + 90) % 90;
    el.style.setProperty('--glint', `${(100 - (side / 90) * 100).toFixed(1)}%`);
  };

  /** Пружина: тянет к ближайшей стороне и останавливает */
  const spring = () => {
    const s = m.current;
    cancelAnimationFrame(s.raf);
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      s.speed += ((s.goal - s.angle) * 42 - s.speed * 9) * dt;
      s.angle += s.speed * dt;
      s.tilt += -s.tilt * Math.min(1, 7 * dt);
      const still = Math.abs(s.goal - s.angle) < 0.1 && Math.abs(s.speed) < 1 && Math.abs(s.tilt) < 0.1;
      if (still) {
        s.angle = s.goal;
        s.tilt = 0;
      }
      draw();
      if (!still) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };

  useEffect(() => {
    const el = root.current;
    const s = m.current;
    if (!el) return;
    const { from, ms } = reduced() ? ENTER.none : ENTER[enter];
    let alive = true;
    s.angle = from;
    s.goal = 0;
    draw();
    const show = (p: number) => {
      if (enter !== 'party') return;
      el.style.setProperty('--rise', String(p));
    };
    if (!ms) {
      show(1);
      return;
    }
    show(0);
    s.entering = true;
    const start = () => {
      if (!alive) return;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - t0) / ms));
        s.angle = from * (1 - easeOut(p));
        show(settle(Math.min(1, p * 1.35)));
        draw();
        if (p < 1) s.raf = requestAnimationFrame(step);
        else s.entering = false;
      };
      s.raf = requestAnimationFrame(step);
    };
    // Ждём картинку, иначе на медленном телефоне прилетел бы пустой кружок
    const img = el.querySelector('img');
    const late = new Promise((r) => window.setTimeout(r, 700));
    void Promise.race([img?.decode().catch(() => undefined), late]).then(start);
    return () => {
      alive = false;
      cancelAnimationFrame(s.raf);
    };
  }, [enter]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (s.entering) return;
    cancelAnimationFrame(s.raf);
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(s, { drag: true, x: e.clientX, y: e.clientY, at: e.timeStamp, speed: 0 });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (!s.drag) return;
    const turn = (e.clientX - s.x) * 0.9;
    s.speed = (turn / Math.max(8, e.timeStamp - s.at)) * 1000;
    s.angle += turn;
    s.tilt = Math.max(-24, Math.min(24, s.tilt - (e.clientY - s.y) * 0.3));
    Object.assign(s, { x: e.clientX, y: e.clientY, at: e.timeStamp });
    draw();
  };
  const up = () => {
    const s = m.current;
    if (!s.drag) return;
    s.drag = false;
    // Сильный взмах даёт не больше одного оборота: быстрое мелькание ни к чему
    s.speed = Math.max(-620, Math.min(620, s.speed));
    s.goal = Math.round((s.angle + s.speed * 0.32) / 180) * 180;
    if (reduced()) {
      s.angle = s.goal;
      s.tilt = 0;
      draw();
    } else spring();
  };

  return (
    <div
      ref={root} className={`coin${look.rare ? ' is-rare' : ''}`} style={look.style} aria-hidden="true"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    >
      <span className="coin__shadow" />
      <div className="coin__body">
        {edge.map((style, i) => (
          <i key={i} className="coin__edge" style={style} />
        ))}
        {[look.front, look.back].map((src, i) => (
          <span key={i} className={`coin__face${i ? ' is-back' : ''}`}>
            <i className="coin__enamel" />
            <img src={src} alt="" draggable={false} />
            <i className="coin__glint" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Кусочки, которые один раз взлетают из-за медали и мягко опадают */
const BITS = Array.from({ length: 18 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  return {
    '--dx': `${side * (34 + ((i * 47) % 118))}px`,
    '--up': `${-(38 + ((i * 29) % 62))}px`,
    '--spin': `${side * (90 + ((i * 53) % 200))}deg`,
    '--wait': `${(0.95 + (i % 6) * 0.05).toFixed(2)}s`,
    '--paint': ['#ffc02e', '#faf2e4', '#2b2733', 'var(--bit)'][i % 4],
  } as CSSProperties;
});

/** Верх окна с медалью: сцена в её цвете. party - вручение */
export function MedalStage({ badgeId, party = false }: { badgeId: string; party?: boolean }) {
  return (
    <div className={`medal-stage${party ? ' is-party' : ''}`} style={medalLook(badgeId).style}>
      {party && BITS.map((style, i) => <i key={i} className="medal-stage__bit" style={style} aria-hidden="true" />)}
      <MedalCoin badgeId={badgeId} enter={party ? 'party' : 'turn'} />
    </div>
  );
}

/**
 * «Забрать»: медаль улетает во вкладку «Медали», чтобы было видно, где её
 * потом искать. Летит копия поверх всего, потому что окно в это время уходит.
 */
export function flyToShelf(from: HTMLElement | null) {
  const coin = from?.querySelector<HTMLElement>('.coin');
  const icon = document.querySelector('[data-tab="profile"] svg');
  if (!coin || reduced()) return;
  const a = coin.getBoundingClientRect();
  // В играх нижнего меню нет: медаль просто уходит вниз за край
  const app = appRect();
  const b = icon?.getBoundingClientRect() ?? new DOMRect(app.left + app.width / 2 - 14, app.bottom + 30, 28, 28);
  const copy = coin.cloneNode(true) as HTMLElement;
  copy.classList.add('is-flying');
  Object.assign(copy.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, fontSize: `${a.width}px` });
  document.body.appendChild(copy);
  coin.style.visibility = 'hidden';
  const dx = b.left + b.width / 2 - a.left - a.width / 2;
  const dy = b.top + b.height / 2 - a.top - a.height / 2;
  const done = () => copy.remove();
  const flight = copy.animate(
    [
      { transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.6, 1)' },
      { transform: `translate(${dx * 0.18}px, -26px) scale(0.94)`, offset: 0.28, easing: 'cubic-bezier(0.5, 0, 0.75, 0.6)' },
      { transform: `translate(${dx}px, ${dy}px) scale(${((b.width * 1.1) / a.width).toFixed(3)})` },
    ],
    { duration: 720, fill: 'forwards' },
  );
  flight.finished.then(() => {
    done();
    icon?.animate([{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-8deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
  }, done);
}
