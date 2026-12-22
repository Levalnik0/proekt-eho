import type { ReactNode } from 'react';

/**
 * Сценки на карточках: у каждой игры, истории и теста своя, про то, что
 * внутри. Не значок в кружке: по рисунку карточку узнают, ещё не прочитав.
 *
 * Поле 160 на 96, низ рисунка стоит на нижнем крае карточки.
 * Цвета: I - чернила, C - бумага, D и L - тёмный и светлый тон самой карточки.
 */
const I = '#2b2733';
const C = '#fffaf0';
const D = 'var(--tile-dark)';
const L = 'var(--tile-light)';

const line = { fill: 'none', stroke: I, strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Глаза и улыбка: одинаковые у всех, поэтому рисунки держатся вместе */
function Face({ x, y, s = 1, mouth = 'M-5 6q5 5 10 0', color = I }: { x: number; y: number; s?: number; mouth?: string; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-7" rx="2.6" ry="3.4" fill={color} />
      <ellipse cx="7" rx="2.6" ry="3.4" fill={color} />
      <path d={mouth} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

/** Человек по пояс: голова и плечи, как на знаке «Эхо» */
function Person({ x, color, s = 1, face = I }: { x: number; color: string; s?: number; face?: string | null }) {
  return (
    <g transform={`translate(${x} 96) scale(${s})`} fill={color}>
      <path d="M-25 0v-8a25 25 0 0 1 50 0v8Z" />
      <circle cy="-52" r="17" />
      {face && <Face x={0} y={-54} color={face} />}
    </g>
  );
}

function Word({ x, y, size, children, fill = I }: { x: number; y: number; size: number; children: string; fill?: string }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight="900" textAnchor="middle" fill={fill}>
      {children}
    </text>
  );
}

function Lens({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <path d={`M${x + r * 0.75} ${y + r * 0.75}l18 18`} stroke={I} strokeWidth="10" strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill={C} stroke={I} strokeWidth="6" />
    </>
  );
}

const SCENES: Record<string, ReactNode> = {
  /* ── Игры ── */
  'game/swipe': (
    <>
      <g transform="rotate(-14 52 70)">
        <rect x="26" y="22" width="52" height="88" rx="9" fill={D} />
        <path d="m42 50 20 20m0-20L42 70" {...line} stroke={C} strokeWidth="7" />
      </g>
      <g transform="rotate(12 108 70)">
        <rect x="80" y="14" width="56" height="96" rx="9" fill={C} />
        <path d="m94 52 11 11 19-23" {...line} strokeWidth="7" />
      </g>
    </>
  ),
  'game/lab/glitch': (
    <>
      <rect x="6" y="10" width="42" height="50" rx="4" fill={I} />
      <circle cx="33" cy="26" r="8" fill={C} />
      <path d="M27 10v50M6 36h42" stroke={D} strokeWidth="4" />
      <path d="M62 96V48l-2-26 20 13q12-4 24 0l20-13-2 26v48Z" fill={C} />
      <path d="M52 62h26v9H52zM108 46h26v8h-26zM112 76h20v7h-20z" fill={L} />
      <Face x={92} y={58} s={1.5} mouth="M-5 5q2.5 4 5 0 2.5 4 5 0" />
    </>
  ),
  'game/lab/imp': (
    <>
      <Person x={30} color={L} />
      <Person x={130} color={L} />
      <Person x={80} color={C} s={1.2} face={null} />
      <path d="M58 26q22-7 44 0 1 18-12 17-6 0-10-7-4 7-10 7-13 1-12-17Z" fill={I} />
      <circle cx="70" cy="33" r="3.4" fill={C} />
      <circle cx="90" cy="33" r="3.4" fill={C} />
      <path d="M75 48q6 4 11-1" {...line} strokeWidth="2.6" />
    </>
  ),
  'game/lab/safe': (
    <>
      <rect x="14" y="14" width="84" height="76" rx="10" fill={I} />
      <path d="M24 88h14v8H24zM74 88h14v8H74z" fill={I} />
      <rect x="22" y="22" width="68" height="60" rx="5" fill={L} />
      <circle cx="54" cy="52" r="19" fill={C} stroke={I} strokeWidth="5" />
      <path d="M54 52V38M54 52l11 7" {...line} />
      <g transform="rotate(8 126 60)">
        <rect x="104" y="32" width="46" height="54" rx="3" fill={C} />
        <Word x={127} y={55} size={17}>4 7</Word>
        <Word x={127} y={76} size={17}>1 9</Word>
      </g>
    </>
  ),
  'game/lab/race': (
    <>
      <path d="M-24 130C-6 40 60 74 82 40S140 6 190 12" fill="none" stroke={I} strokeWidth="38" />
      <path d="M-24 130C-6 40 60 74 82 40S140 6 190 12" fill="none" stroke={C} strokeWidth="3" strokeDasharray="9 10" />
      <g transform="translate(70 52) rotate(-48)">
        <path d="M-17-13h10v26h-10zM8-13h10v26H8z" fill={C} />
        <rect x="-23" y="-10" width="47" height="20" rx="9" fill={L} />
        <rect x="-3" y="-7" width="12" height="14" rx="4" fill={I} />
      </g>
      <g transform="rotate(-8 122 72)">
        <rect x="94" y="58" width="58" height="26" rx="8" fill={C} />
        <Word x={123} y={76} size={17}>слово</Word>
      </g>
    </>
  ),
  'game/lab/filter': (
    <>
      <path d="M134 8a19 19 0 1 0 16 30 16 16 0 0 1-16-30Z" fill={C} />
      <g transform="rotate(-9 52 62)">
        <rect x="10" y="36" width="82" height="54" rx="5" fill={L} />
      </g>
      <g transform="rotate(5 86 66)">
        <rect x="42" y="38" width="88" height="60" rx="5" fill={C} />
        <path d="m44 41 42 31 42-31" {...line} />
        <circle cx="86" cy="73" r="9" fill={D} stroke={I} strokeWidth="4" />
      </g>
    </>
  ),
  'game/slang': (
    <>
      <path d="M14 6h76a9 9 0 0 1 9 9v21a9 9 0 0 1-9 9H40L26 58V45H14a9 9 0 0 1-9-9V15a9 9 0 0 1 9-9Z" fill={C} />
      <Word x={52} y={32} size={20}>кринж</Word>
      <path d="M82 46h64a9 9 0 0 1 9 9v19a9 9 0 0 1-9 9h-6v13l-14-13H82a9 9 0 0 1-9-9V55a9 9 0 0 1 9-9Z" fill={I} />
      <Word x={114} y={71} size={20} fill={C}>имба</Word>
    </>
  ),
  'game/lab/detective': (
    <>
      <g transform="rotate(-6 60 58)">
        <rect x="18" y="14" width="84" height="90" rx="4" fill={C} />
        <rect x="26" y="22" width="68" height="56" fill={L} />
        <path d="M26 78V58l18-15 15 14 13-9 22 17v13Z" fill={D} />
        <circle cx="78" cy="35" r="7" fill={C} />
      </g>
      <Lens x={106} y={52} r={25} />
      <path d="M94 63V50l12-10 12 10v13Z" fill={D} />
      <path d="M102 63v-9h8v9Z" fill={I} />
    </>
  ),
  'game/lab/net': (
    <>
      <path d="M58 40 92 14M98 66l38 16" {...line} stroke={D} strokeWidth="5" strokeDasharray="2 10" />
      <path d="M22 78 58 40 98 66 138 24" {...line} strokeWidth="6" />
      {[[22, 78], [58, 40], [98, 66]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="13" fill={C} stroke={I} strokeWidth="5" />
      ))}
      <circle cx="92" cy="14" r="9" fill={D} />
      <circle cx="136" cy="82" r="9" fill={D} />
      <circle cx="138" cy="24" r="18" fill={I} />
      <path d="m130 24 6 6 11-12" {...line} stroke={C} strokeWidth="5" />
    </>
  ),
  'game/lab/windows': (
    <>
      <path d="M10 96V12h140v84Z" fill={I} />
      {[22, 66, 110].map((x) => (
        <g key={x}>
          <rect x={x} y="22" width="28" height="28" rx="2" fill={x === 66 ? C : D} />
          <rect x={x} y="62" width="28" height="28" rx="2" fill={x === 66 ? D : C} />
        </g>
      ))}
      <circle cx="80" cy="36" r="6" fill={I} />
      <path d="M69 50q0-9 11-9t11 9Z" fill={I} />
      <path d="M22 62h13v28H22zM110 62h28v14h-28z" fill={L} />
    </>
  ),

  /* ── Истории: только завязка, без намёка на финал ── */
  'quest/new-contact': (
    <>
      <circle cx="46" cy="64" r="32" fill={C} />
      <Face x={46} y={62} s={1.6} />
      <circle cx="73" cy="83" r="13" fill={I} />
      <path d="M73 77v12m-6-6h12" stroke={C} strokeWidth="4" strokeLinecap="round" />
      <path d="M92 8h52a11 11 0 0 1 11 11v15a11 11 0 0 1-11 11h-34L94 58V45a11 11 0 0 1-13-11V19A11 11 0 0 1 92 8Z" fill={I} />
      <Word x={118} y={33} size={19} fill={C}>прив)</Word>
    </>
  ),
  'quest/easy-job': (
    <g transform="rotate(-4 80 56)">
      <path d="M24 12h112v62H24Z" fill={C} />
      <Word x={80} y={44} size={26}>3000 ₽</Word>
      <path d="M46 58h68" {...line} strokeWidth="5" />
      {[24, 43, 62, 100, 119].map((x) => (
        <g key={x}>
          <path d={`M${x} 74h17v32H${x}Z`} fill={C} />
          <path d={`M${x + 8.5} 81v13`} stroke={I} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="80" cy="13" r="6" fill={D} />
    </g>
  ),
  'quest/too-much-known': (
    <>
      <rect x="36" y="6" width="64" height="102" rx="11" fill={I} />
      <rect x="42" y="13" width="52" height="92" rx="5" fill={L} />
      <path d="M47 19h18M72 19h17" stroke={C} strokeWidth="3" strokeLinecap="round" />
      <path d="M42 96V64l17-15 17 15v32ZM74 96V74l11-9 9 8v23Z" fill={D} />
      <path d="M53 68h12v12H53z" fill={C} />
      <path d="M118 84S96 62 96 48a22 22 0 0 1 44 0c0 14-22 36-22 36Z" fill={C} stroke={I} strokeWidth="5" />
      <circle cx="118" cy="48" r="8" fill={I} />
    </>
  ),
  'quest/own-people': (
    <>
      <Person x={26} color={L} s={0.86} />
      <Person x={92} color={L} s={0.86} />
      <Person x={59} color={D} s={1.04} />
      <Person x={137} color={C} s={0.8} />
    </>
  ),

  /* ── Кто ты? ── */
  'test/trust-scale': (
    <>
      <path d="M18 60h124" stroke={I} strokeWidth="14" strokeLinecap="round" />
      <path d="M18 60h62" stroke={C} strokeWidth="6" strokeLinecap="round" />
      <circle cx="94" cy="56" r="29" fill={C} stroke={I} strokeWidth="5" />
      <Face x={94} y={54} s={1.5} mouth="M-5 6h10" />
      <path d="M18 80v8M49 80v8M142 80v8" {...line} strokeWidth="5" />
    </>
  ),
  'test/pressure': (
    <>
      <path d="M69 8a11 11 0 1 1 22 0" {...line} strokeWidth="7" />
      <path d="M54 6h52a5 5 0 0 1 5 4l6 28H43l6-28a5 5 0 0 1 5-4Z" fill={I} />
      <Word x={80} y={30} size={18} fill={C}>100</Word>
      <ellipse cx="80" cy="66" rx="60" ry="30" fill={C} />
      <Face x={80} y={64} s={1.7} mouth="M-6 7q3-4 6 0t6 0" />
      <path d="m20 34-8-9M140 34l8-9" {...line} strokeWidth="5" />
    </>
  ),
  'test/recognition': (
    <>
      <path d="M80 94C40 70 26 52 26 32a27 27 0 0 1 54-8 27 27 0 0 1 54 8c0 20-14 38-54 62Z" fill={C} />
      <Face x={80} y={44} s={1.8} />
      <g transform="rotate(10 124 76)">
        <rect x="98" y="60" width="54" height="30" rx="15" fill={I} />
        <Word x={125} y={81} size={18} fill={C}>+99</Word>
      </g>
    </>
  ),
  'mirror/teen': (
    <>
      <Person x={42} color={I} s={1.2} face={C} />
      <path d="M90 10h52a11 11 0 0 1 11 11v32a11 11 0 0 1-11 11h-34L92 77V64a11 11 0 0 1-13-11V21a11 11 0 0 1 11-11Z" fill={C} />
      <Word x={116} y={51} size={40}>?</Word>
    </>
  ),

  /* ── Родителям и «Понять ребёнка» ── */
  'check-message': (
    <>
      <path d="M20 14h92a11 11 0 0 1 11 11v38a11 11 0 0 1-11 11H46L28 90V74h-8A11 11 0 0 1 9 63V25a11 11 0 0 1 11-11Z" fill={C} />
      <path d="M27 34h44M27 50h34" {...line} strokeWidth="7" />
      <Lens x={106} y={50} r={25} />
      <path d="M106 37v14" stroke={I} strokeWidth="7" strokeLinecap="round" />
      <circle cx="106" cy="62" r="4" fill={I} />
    </>
  ),
  'crisis-protocol': (
    <>
      <circle cx="80" cy="48" r="32" fill="none" stroke={C} strokeWidth="22" />
      <circle cx="80" cy="48" r="32" fill="none" stroke={I} strokeWidth="22" strokeDasharray="20 30.27" />
      <path d="M-32 84q14-12 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0V100H-32Z" fill={D} />
    </>
  ),
  understand: (
    <>
      <Person x={54} color={I} s={1.15} face={C} />
      <Person x={108} color={C} s={0.95} />
      <path d="M130 30c-10-7-14-11-14-16a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 5-4 9-14 16Z" fill={D} />
    </>
  ),
  'quest/day-in-life': (
    <>
      <path d="m52 86-8 12M108 86l8 12" {...line} strokeWidth="8" />
      <path d="M36 34a18 18 0 0 1 26-20ZM124 34A18 18 0 0 0 98 14Z" fill={I} />
      <circle cx="80" cy="54" r="38" fill={C} stroke={I} strokeWidth="7" />
      <path d="M80 54 66 66M80 54 56 46" {...line} strokeWidth="6" />
      <path d="M80 25v5M80 78v5M104 54h5" {...line} strokeWidth="3" />
    </>
  ),
  'mirror/adult': (
    <>
      <path d="M80 80v24" stroke={I} strokeWidth="14" strokeLinecap="round" />
      <ellipse cx="80" cy="44" rx="37" ry="40" fill={C} stroke={I} strokeWidth="7" />
      <path d="M54 71a26 24 0 0 1 52 0q-11 11-26 11T54 71Z" fill={D} />
      <circle cx="80" cy="35" r="17" fill={L} />
      <Face x={80} y={34} />
    </>
  ),
  'test/reaction-style': (
    <>
      <path d="M71 2h18v12H71z" fill={I} />
      <path d="m114 20 9-9" {...line} strokeWidth="8" />
      <circle cx="80" cy="54" r="38" fill={C} stroke={I} strokeWidth="7" />
      <path d="M87 24 60 58h17l-5 26 28-36H83Z" fill={D} stroke={I} strokeWidth="4" strokeLinejoin="round" />
    </>
  ),
  'test/digital-trust': (
    <>
      <path d="M50 46V30a24 24 0 0 1 46-9" fill="none" stroke={I} strokeWidth="11" strokeLinecap="round" />
      <rect x="34" y="42" width="78" height="60" rx="11" fill={C} />
      <Face x={73} y={66} s={1.7} />
      <g fill="none" stroke={I} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="136" cy="38" r="11" />
        <path d="M136 50v34h10m-10-13h8" />
      </g>
    </>
  ),
  'test/generation-language': (
    <>
      <path d="M80 28C62 16 40 14 16 18v70c24-4 46-2 64 10 18-12 40-14 64-10V18c-24-4-46-2-64 10Z" fill={C} />
      <path d="M80 28v70" {...line} />
      <Word x={48} y={66} size={36}>А</Word>
      <Word x={112} y={62} size={25}>лол</Word>
    </>
  ),

  /* ── Главная ── */
  games: (
    <>
      <path d="M46 22h68c26 0 38 28 40 56 1 20-20 22-28 8l-8-12H42l-8 12C26 100 5 98 6 78c2-28 14-56 40-56Z" fill={C} />
      <path d="M46 36v24M34 48h24" stroke={I} strokeWidth="9" strokeLinecap="round" />
      <circle cx="107" cy="56" r="8" fill={D} stroke={I} strokeWidth="4" />
      <circle cx="124" cy="40" r="8" fill={D} stroke={I} strokeWidth="4" />
    </>
  ),
  stories: (
    <>
      <path d="M20 6h68a11 11 0 0 1 11 11v18a11 11 0 0 1-11 11H38L20 60V46A11 11 0 0 1 9 35V17A11 11 0 0 1 20 6Z" fill={C} />
      <path d="M34 26h.1M54 26h.1M74 26h.1" stroke={I} strokeWidth="9" strokeLinecap="round" />
      <path d="M76 48h66a11 11 0 0 1 11 11v16a11 11 0 0 1-11 11v12l-16-12H76a11 11 0 0 1-11-11V59a11 11 0 0 1 11-11Z" fill={I} />
      <path d="M82 67h54" stroke={C} strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  tests: (
    <>
      <path d="M36 96V54a44 44 0 0 1 88 0v42Z" fill={C} />
      <path d="M80 10a44 44 0 0 1 44 44v42H80Z" fill={D} />
      <Face x={80} y={52} s={2.4} />
    </>
  ),
  parents: (
    <>
      <Person x={56} color={I} s={1.25} face={C} />
      <Person x={108} color={C} s={0.94} />
    </>
  ),
  'coop/48': (
    <>
      <path d="M12 28h56v18a11 11 0 1 1 0 22v32H12Z" fill={C} />
      <path d="M92 22h56v78H92V72a11 11 0 1 0 0-24Z" fill={I} />
      <Face x={38} y={56} s={1.6} />
      <Face x={124} y={54} s={1.6} color={C} />
    </>
  ),
};

/** Рисунок карточки по её адресу. Для читалок с экрана он не нужен: есть название. */
export function Scene({ route }: { route: string }) {
  return (
    <svg className="tile__scene" viewBox="0 0 160 96" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {SCENES[route]}
    </svg>
  );
}
