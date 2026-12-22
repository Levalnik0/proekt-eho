import type { CSSProperties, ReactNode } from 'react';
import { MEDAL_STYLE, type MedalShape } from './medalGlyphs';

/**
 * Медали: значки-эмаль в том же стиле, что и рисунки на карточках.
 * У каждой свой рисунок про то, за что её дали, своя форма и цвет темы.
 *
 * Рисунок живёт в квадрате от -30 до 30 вокруг нуля. Цвета через переменные,
 * чтобы закрытая медаль была той же картинкой, только в один тихий тон.
 */
const I = 'var(--medal-ink)';
const C = 'var(--medal-paper)';
const D = 'var(--medal-dark)';
const L = 'var(--medal-light)';

const line = { fill: 'none', stroke: I, strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Волнистый край: радиус плавно ходит туда-сюда */
function wavy(lobes: number, radius: number, depth: number) {
  const points = Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    const r = radius + depth * Math.cos(lobes * a);
    return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
}

const SHAPES: Record<MedalShape, string> = {
  scallop: wavy(14, 41, 2.2),
  flower: wavy(7, 40, 4),
  round: wavy(1, 42, 0),
  hexagon: 'M0-42 36-21V21L0 42-36 21V-21Z',
  shield: 'M-34-34Q0-44 34-34V2Q32 28 0 42-32 28-34 2Z',
  soft: 'M-22-37H22Q37-37 37-22V22Q37 37 22 37H-22Q-37 37-37 22V-22Q-37-37-22-37Z',
};

function Face({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-6" rx="2.4" ry="3.2" fill={I} />
      <ellipse cx="6" rx="2.4" ry="3.2" fill={I} />
      <path d="M-5 6q5 5 10 0" {...line} strokeWidth="2.4" />
    </g>
  );
}

function Person({ x, y = 0, s = 1, color }: { x: number; y?: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <circle cy="-13" r="11" />
      <path d="M-17 22V17a17 17 0 0 1 34 0v5Z" />
    </g>
  );
}

function Word({ x = 0, y, size, fill = I, children }: { x?: number; y: number; size: number; fill?: string; children: string }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight="900" textAnchor="middle" fill={fill}>
      {children}
    </text>
  );
}

const STAR = 'm0-9 2.7 5.6 6.2.8-4.5 4.3 1.1 6.1L0 4.9l-5.5 2.9 1.1-6.1-4.5-4.3 6.2-.8Z';

const PICTURES: Record<string, ReactNode> = {
  // Страница профиля и глаз, который её рассматривает
  'check-profile': (
    <>
      <rect x="-19" y="-28" width="38" height="50" rx="6" fill={C} />
      <Person x={0} y={-6} s={0.72} color={D} />
      <path d="M-26 18Q0-4 26 18 0 40-26 18Z" fill={C} stroke={I} strokeWidth="4" strokeLinejoin="round" />
      <circle cy="18" r="6.5" fill={I} />
    </>
  ),
  reported: (
    <>
      <path d="M-15-24Q0-32 12-24T27-24V4Q14 12 2 5T-15 5Z" fill={C} />
      <path d="M-17-27V29" {...line} strokeWidth="6" />
      <path d="M6-17v9M6-1v.1" {...line} strokeWidth="5" />
    </>
  ),
  'calm-no': (
    <>
      <path d="M-20-22H20Q29-22 29-13V7Q29 16 20 16H-4L-16 27V16H-20Q-29 16-29 7V-13Q-29-22-20-22Z" fill={C} />
      <Word y={5} size={23}>нет</Word>
    </>
  ),
  'double-check': (
    <>
      <path d="m11 11 15 15" {...line} strokeWidth="10" />
      <circle cx="-4" cy="-4" r="20" fill={C} stroke={I} strokeWidth="6" />
      <path d="m-13-4 6 7L6-11" {...line} strokeWidth="5" />
    </>
  ),
  // Взрослый и ребёнок рядом смотрят в один телефон
  'call-team': (
    <>
      <Person x={-12} y={-5} s={1.05} color={C} />
      <Person x={15} y={5} s={0.78} color={L} />
      <Face x={-12} y={-20} s={0.85} />
      <Face x={15} y={-6} s={0.65} />
      <rect x="-9" y="8" width="17" height="22" rx="4" fill={I} />
      <path d="M-4.5 15H3.5M-4.5 21H.5" {...line} stroke={C} strokeWidth="2.6" />
    </>
  ),
  // Дорога, пройденная до конца
  'been-there': (
    <>
      <path d="M-14 31C-34 10 24 14 16-4 12-14-10-8-4-24" fill="none" stroke={C} strokeWidth="13" strokeLinecap="round" />
      <path d="M-14 31C-34 10 24 14 16-4 12-14-10-8-4-24" {...line} strokeWidth="2.6" strokeDasharray="5 7" />
      <path d="M-4-20V-34" {...line} />
      <path d="M-3-34 13-29-3-23Z" fill={I} />
    </>
  ),
  replay: (
    <>
      <circle r="17" fill={C} />
      <path d="M-5-8 9 0-5 8Z" fill={I} stroke={I} strokeWidth="3" strokeLinejoin="round" />
      <path d="M24-8A25 25 0 1 0 25 5" {...line} strokeWidth="5" />
      <path d="M26-21V-7H12" {...line} strokeWidth="5" />
    </>
  ),
  // Три полки, на каждой отмечено по флажку
  'read-flags': (
    <>
      {[-19, 0, 19].map((y, i) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <rect x="-25" y="-7" width="50" height="14" rx="4" fill={i === 1 ? L : C} />
          <path d="M-17-4V4" {...line} strokeWidth="2.6" />
          <path d="M-17-4.5-8-1.5-17 1.5Z" fill={I} />
          <path d={`M-1 0H${[16, 10, 14][i]}`} {...line} strokeWidth="3" />
        </g>
      ))}
    </>
  ),
  checker: (
    <>
      <path d="M-21-27H14Q22-27 22-19V-3Q22 5 14 5H-9L-19 14V5H-21Q-29 5-29-3V-19Q-29-27-21-27Z" fill={C} />
      <path d="M-19-16H11M-19-6H3" {...line} />
      <circle cx="14" cy="15" r="14" fill={I} />
      <path d="m7 15 5 6 9-11" {...line} stroke={C} strokeWidth="4.5" />
    </>
  ),
  // Лицо из двух половинок: снаружи и внутри
  'self-scan': (
    <>
      <path d="M0-27A27 27 0 0 0 0 27Z" fill={C} />
      <path d="M0-27A27 27 0 0 1 0 27Z" fill={D} />
      <Face y={-4} s={1.7} />
    </>
  ),
  'full-profile': (
    <>
      <Person x={0} y={7} s={0.95} color={C} />
      <Face y={-6} s={0.8} />
      <g fill={I}>
        <path d={STAR} transform="translate(-21 -16) scale(.8)" />
        <path d={STAR} transform="translate(0 -24) scale(.8)" />
        <path d={STAR} transform="translate(21 -16) scale(.8)" />
      </g>
    </>
  ),
  'mirror-teen': (
    <>
      <path d="M0 16V29M-13 29H13" {...line} strokeWidth="6" />
      <ellipse cy="-6" rx="20" ry="24" fill={C} stroke={I} strokeWidth="5" />
      <Face y={-7} s={1.25} />
    </>
  ),
  'spotted-drop': (
    <>
      <g transform="rotate(-8)">
        <rect x="-27" y="-18" width="54" height="36" rx="6" fill={C} />
        <path d="M-27-9H27V-1H-27Z" fill={I} />
        <path d="M-19 9H-5" {...line} />
      </g>
      <circle cx="17" cy="14" r="13" fill={I} />
      <path d="m12 9 10 10m0-10L12 19" {...line} stroke={C} strokeWidth="4.5" />
    </>
  ),
  // Замок «закрытой компании», который разглядели
  'spotted-group': (
    <>
      <path d="M-12-6V-16A12 12 0 0 1 12-16V-6" {...line} strokeWidth="6" />
      <rect x="-22" y="-9" width="44" height="35" rx="8" fill={C} />
      <path d="M-15 8Q0-5 15 8 0 21-15 8Z" fill={I} />
      <circle cy="8" r="4" fill={C} />
    </>
  ),
  'geo-aware': (
    <>
      <path d="m-29 7 18-7L11 7 29 0V22L11 29-11 22-29 29Z" fill={L} />
      <path d="M0 17Q-19-3-19-13A19 19 0 0 1 19-13Q19-3 0 17Z" fill={C} stroke={I} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-5-20v13M5-20v13" {...line} strokeWidth="5" />
    </>
  ),
  bullseye: (
    <>
      <circle r="26" fill={C} />
      <circle r="16" fill={D} />
      <circle r="7" fill={C} />
      <path d="M0 0 21-21" {...line} strokeWidth="5" />
      <path d="M17-17V-28L27-32V-24L34-23 28-15H17Z" fill={I} />
    </>
  ),
  surprised: (
    <>
      <path d="M-10 15Q-10 8-16 2A20 20 0 1 1 16 2Q10 8 10 15Z" fill={C} />
      <path d="M-8 21H8M-5 28H5" {...line} strokeWidth="5" />
      <Face y={-12} s={1.2} />
    </>
  ),
  // Слово из чата и его перевод
  translator: (
    <>
      <path d="M-22-28H6Q13-28 13-21V-9Q13-2 6-2H-14L-23 6V-2Q-29-2-29-9V-21Q-29-28-22-28Z" fill={C} />
      <Word x={-8} y={-9.5} size={15}>лол</Word>
      <path d="M-6 3H22Q29 3 29 10V20Q29 27 23 27V34L14 27H-6Q-13 27-13 20V10Q-13 3-6 3Z" fill={I} />
      <Word x={8} y={20} size={13} fill={C}>ха-ха</Word>
    </>
  ),
  ally: (
    <>
      <Person x={-13} y={4} color={C} />
      <Person x={13} y={4} color={L} />
      <Face x={-13} y={-11} s={0.85} />
      <Face x={13} y={-11} s={0.85} />
    </>
  ),
  'checker-adult': (
    <>
      <rect x="-27" y="-25" width="42" height="33" rx="7" fill={C} />
      <path d="M-19-15H6M-19-5H-6" {...line} />
      <path d="m16 17 9 9" {...line} strokeWidth="8" />
      <circle cx="8" cy="8" r="14" fill={C} stroke={I} strokeWidth="5" />
      <path d="M8 1v7M8 14v.1" {...line} strokeWidth="4.5" />
    </>
  ),
  'first-step': (
    <>
      <path d="M-20 28V-28H20V28Z" fill={I} />
      <path d="M-13 28V-21H13V28Z" fill={L} />
      <path d="M-13-21 7-14V34L-13 28Z" fill={C} />
      <circle cx="1" cy="9" r="2.8" fill={I} />
    </>
  ),
  'in-his-shoes': (
    <>
      <path d="M-26-16H-6Q-3-4 9-2 28 1 28 14H-28Q-30-2-26-16Z" fill={C} />
      <rect x="-30" y="12" width="60" height="9" rx="4.5" fill={I} />
      <path d="m-7-3 7-6M1 2l6-7" {...line} />
      <path d="M-26-7H-15" {...line} stroke={D} strokeWidth="5" />
    </>
  ),
  'own-style': (
    <>
      <circle r="25" fill={C} stroke={I} strokeWidth="5" />
      <path d="M14-15 5 5-5-5Z" fill={I} />
      <path d="M-14 15-5-5 5 5Z" fill={D} />
    </>
  ),
  'full-picture': (
    <>
      <path d="m-9-23 9-9 9 9" {...line} strokeWidth="3" />
      <rect x="-26" y="-23" width="52" height="43" rx="4" fill={I} />
      <path d="M-20-17H20V14H-20Z" fill={C} />
      <circle cx="10" cy="-8" r="5" fill={L} />
      <path d="M-20 14V7L-8-6 3 7 9 2 20 11V14Z" fill={D} />
    </>
  ),
  'decision-map': (
    <>
      <path d="m-28-17 19-7V18L-28 25ZM9-17l19-7V18L9 25Z" fill={C} />
      <path d="M-9-24 9-17V25L-9 18Z" fill={L} />
      <path d="M-20 13Q-14-6 0 2T19-9" {...line} strokeDasharray="1 7.5" />
      <path d="m14-18 9 9m0-9-9 9" {...line} strokeWidth="4.5" />
    </>
  ),
  // Рыболовный крючок, на котором никого нет
  'swipe-first': (
    <>
      <circle cx="4" cy="-25" r="5" {...line} />
      <path d="M4-20V9A12 12 0 0 1-20 9V-3L-11 5" {...line} strokeWidth="6" />
      <circle cx="17" cy="16" r="13" fill={C} />
      <path d="m11 16 4 5 8-10" {...line} strokeWidth="4.5" />
    </>
  ),
  'swipe-perfect': (
    <>
      <Word y={13} size={40} fill={C}>10</Word>
      <g fill={I}>
        <path d={STAR} transform="translate(-16 23) scale(.7)" />
        <path d={STAR} transform="translate(0 26) scale(.9)" />
        <path d={STAR} transform="translate(16 23) scale(.7)" />
      </g>
    </>
  ),
  'slang-first': (
    <>
      <path d="M0-17Q-13-26-29-20V21Q-13 16 0 24Z" fill={C} />
      <path d="M0-17Q13-26 29-20V21Q13 16 0 24Z" fill={L} />
      <Word x={-14.5} y={8} size={21}>А</Word>
      <Word x={14.5} y={8} size={21}>Я</Word>
    </>
  ),
  'family-round': (
    <>
      <path d="M-22-27H2Q9-27 9-20V-8Q9-1 2-1H-14L-22 7V-1Q-29-1-29-8V-20Q-29-27-22-27Z" fill={C} />
      <path d="M22 1H-2Q-9 1-9 8V18Q-9 25-2 25H14L22 33V25Q29 25 29 18V8Q29 1 22 1Z" fill={L} />
      <Face x={-10} y={-17} s={0.9} />
      <Face x={10} y={10} s={0.9} />
    </>
  ),
};

export function MedalIcon({
  badgeId,
  size = 44,
  locked = false,
}: {
  badgeId: string;
  size?: number;
  locked?: boolean;
}) {
  const [shape, color] = MEDAL_STYLE[badgeId] ?? ['round', 0];
  return <MedalBody shape={shape} color={color} size={size} locked={locked}>{PICTURES[badgeId] ?? <Face s={1.8} />}</MedalBody>;
}

/** Ещё не найденная секретная медаль */
export function SecretMedal({ size }: { size: number }) {
  return (
    <MedalBody shape="flower" color={0} size={size} locked>
      <Word y={14} size={40}>?</Word>
    </MedalBody>
  );
}

function MedalBody({ shape, color, size, locked, children }: { shape: MedalShape; color: number; size: number; locked: boolean; children: ReactNode }) {
  const d = SHAPES[shape];
  return (
    <svg
      className={`medal-icon${locked ? ' is-locked' : ''}`}
      style={{ '--medal': `var(--card-${color})` } as CSSProperties}
      width={size}
      height={size}
      viewBox="-50 -50 100 100"
      aria-hidden="true"
    >
      <g strokeWidth="8" strokeLinejoin="round">
        <path d={d} transform="translate(0 4)" className="medal-icon__edge" />
        <path d={d} className="medal-icon__rim" />
        <path d={d} transform="scale(.88)" className="medal-icon__face" />
      </g>
      <g transform="scale(.94)">{children}</g>
    </svg>
  );
}

const CONFETTI = Array.from({ length: 16 }, (_, i) => ({
  '--x': `${6 + ((i * 37) % 89)}%`,
  '--drift': `${((i * 23) % 41) - 20}px`,
  '--turn': `${120 + ((i * 67) % 200)}deg`,
  '--wait': `${(0.75 + ((i * 7) % 16) * 0.05).toFixed(2)}s`,
  '--paper': `var(--card-${i % 7})`,
})) as CSSProperties[];

/**
 * Медаль на ленте. При вручении (party) она опускается сверху, качается
 * и успокаивается, а вокруг один раз осыпаются бумажки. Без вспышек и лучей.
 */
export function MedalStage({ badgeId, party = false }: { badgeId: string; party?: boolean }) {
  const color = MEDAL_STYLE[badgeId]?.[1] ?? 0;
  return (
    <div
      className={`medal-stage${party ? ' is-party' : ''}`}
      style={{ '--medal': `var(--card-${color})` } as CSSProperties}
      aria-hidden="true"
    >
      {party && CONFETTI.map((style, i) => <i key={i} className="medal-stage__paper" style={style} />)}
      <div className="medal-stage__swing">
        <svg className="medal-stage__ribbon" viewBox="0 0 60 90" width="60" height="90">
          <path d="M0 0H22L38 90H22Z" className="medal-stage__ribbon-back" />
          <path d="M60 0H38L22 90H38Z" className="medal-stage__ribbon-front" />
        </svg>
        <MedalIcon badgeId={badgeId} size={132} />
      </div>
    </div>
  );
}
