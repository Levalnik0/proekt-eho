import type { ReactNode } from 'react';

const round = { strokeWidth: 34, strokeLinejoin: 'round' as const, stroke: 'currentColor' };

const BODIES: { body: ReactNode; eyes: number }[] = [
  { body: <circle cx="100" cy="100" r="97" />, eyes: 82 },
  { body: <rect x="9" y="9" width="182" height="182" rx="36" transform="rotate(-5 100 100)" />, eyes: 78 },
  { body: <path d="M100 24 180 178H20Z" {...round} />, eyes: 112 },
  {
    body: (
      <>
        <circle cx="100" cy="100" r="62" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx="100" cy="42" r="40" transform={`rotate(${a} 100 100)`} />
        ))}
      </>
    ),
    eyes: 90,
  },
  { body: <path d="M100 2C124 46 188 78 188 126a88 74 0 0 1-176 0C12 78 76 46 100 2Z" />, eyes: 110 },
  {
    body: <path d="m100 24 23 45 50 8-36 36 8 50-45-23-45 23 8-50-36-36 50-8Z" {...round} strokeWidth={42} />,
    eyes: 92,
  },
  {
    body: (
      <>
        <circle cx="56" cy="118" r="54" />
        <circle cx="146" cy="116" r="52" />
        <circle cx="98" cy="70" r="62" />
        <rect x="50" y="104" width="100" height="68" rx="30" />
      </>
    ),
    eyes: 80,
  },
  { body: <path d="M10 200V98a90 90 0 0 1 180 0v102Z" />, eyes: 84 },
];

const MOUTHS = ['M88 0q12 13 24 0', 'M90 3q13 7 23-4', 'M91 2h18'];

/** Фигура-персонаж. Цвет тела берётся из color. disguise - накладные очки, нос и усы подставного. */
export function Critter({ n, shut = false, disguise = false }: { n: number; shut?: boolean; disguise?: boolean }) {
  const { body, eyes } = BODIES[n - 1];
  return (
    <svg viewBox="0 0 200 200" className={`critter${shut ? ' is-shut' : ''}`} aria-hidden="true">
      <g fill="currentColor">{body}</g>
      <g transform={`translate(0 ${eyes})`}>
        <g className="critter__cheeks">
          <ellipse cx="62" cy="17" rx="10" ry="6" />
          <ellipse cx="138" cy="17" rx="10" ry="6" />
        </g>
        <g className="critter__look">
          {[80, 120].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <g className="critter__eye">
                <ellipse rx="6.5" ry="8.5" fill="#2b2733" />
                <circle cx="2" cy="-3" r="2.2" fill="#fff" />
              </g>
            </g>
          ))}
        </g>
        <path
          d={MOUTHS[(n - 1) % 3]} transform="translate(0 20)"
          fill="none" stroke="#2b2733" strokeWidth="4.5" strokeLinecap="round"
        />
        {disguise && (
          <g className="critter__disguise" stroke="#2b2733" strokeLinecap="round" strokeLinejoin="round">
            <g fill="none" strokeWidth="5">
              <circle cx="78" cy="0" r="19" />
              <circle cx="122" cy="0" r="19" />
              <path d="M64-29q14-9 27-1M109-30q14-8 27 1" strokeWidth="8" />
            </g>
            <path
              d="M100 24c-9-10-26-8-31 3-3 7-9 8-13 5 3 13 27 17 44 4 17 13 41 9 44-4-4 3-10 2-13-5-5-11-22-13-31-3Z"
              fill="#2b2733" strokeWidth="2"
            />
            <path d="M100-6c-3 9-13 14-12 22 1 7 7 9 12 9s11-2 12-9c1-8-9-13-12-22Z" fill="#ffb59a" strokeWidth="4" />
          </g>
        )}
      </g>
    </svg>
  );
}
