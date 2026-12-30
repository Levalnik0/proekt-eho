import { useEffect, useState } from 'react';
import { buzz } from '../fx';

/**
 * Знак «Эхо» - взрослый и ребёнок рядом, одного роста, плечом к плечу.
 *
 * Они на равных: ни один не выше другого. Там, где фигуры пересекаются,
 * общий светлый тон - то, что появляется, когда они разговаривают.
 * Без него знак читался бы как обычная иконка «контакты».
 *
 * Те же контуры лежат в public/icon.svg и scripts/gen-icons.py.
 */
const ADULT = 'M8 73a27 27 0 0 1 54 0v11H17a9 9 0 0 1-9-9Z';
const KID = 'M38 73a27 27 0 0 1 54 0v2a9 9 0 0 1-9 9H38Z';
const SHARED = 'M50 50.55A27 27 0 0 1 62 73V84H38V73A27 27 0 0 1 50 50.55Z';
/** Одним цветом общая часть бледнее, поэтому фигуры рисуем без неё */
const ADULT_ONLY = 'M8 73A27 27 0 0 1 50 50.55A27 27 0 0 0 38 73V84H17A9 9 0 0 1 8 75Z';
const KID_ONLY = 'M92 73A27 27 0 0 0 50 50.55A27 27 0 0 1 62 73V84H83A9 9 0 0 0 92 75Z';

type Props = {
  /** Размер в пикселях (знак квадратный) */
  size?: number;
  /** Одноцветный вариант - например, для таб-бара в неактивном состоянии */
  color?: string;
  className?: string;
};

export function EchoMark({ size = 48, color, className }: Props) {
  const adult = color ?? 'var(--logo-navy)';
  const kid = color ?? 'var(--logo-teal)';

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      role="img"
      aria-label="Эхо"
    >
      <g transform="translate(-7 -6.43) scale(1.14)">
        <circle className="echo-mark__adult" cx="34" cy="28" r="13" fill={adult} />
        <circle className="echo-mark__kid" cx="66" cy="28" r="13" fill={kid} />
        <path d={color ? ADULT_ONLY : ADULT} fill={adult} />
        <path d={color ? KID_ONLY : KID} fill={kid} />
        <path className="echo-mark__shared" d={SHARED} fill={color ?? 'var(--logo-shared)'} opacity={color ? 0.45 : undefined} />
      </g>
    </svg>
  );
}

/** Столько длится оживление знака, вместе с хвостом у последней буквы */
const PLAY_MS = 1500;

/**
 * Знак с названием в шапке. От касания оживает: взрослый кивает, ребёнок
 * отвечает, они наклоняются друг к другу, и общая часть плавно появляется заново.
 * Мышью достаточно навести, пальцем - нажать.
 */
export function EchoBrand({ className = '' }: { className?: string }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setPlaying(false), PLAY_MS);
    return () => window.clearTimeout(t);
  }, [playing]);

  return (
    <button
      type="button"
      className={`echo-brand ${className} ${playing ? 'is-playing' : ''}`}
      aria-label="Эхо"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setPlaying(true);
      }}
      onClick={() => {
        buzz('tap');
        setPlaying(true);
      }}
    >
      <EchoMark size={30} />
      <span className="echo-brand__word" aria-hidden="true">
        {['Э', 'Х', 'О'].map((letter, i) => (
          <i key={letter} style={{ animationDelay: `${0.12 + i * 0.12}s` }}>
            {letter}
          </i>
        ))}
      </span>
    </button>
  );
}

/**
 * Знак для заставки (screens/ColorScreen): взрослый и ребёнок подходят с двух
 * сторон, наклоняются друг к другу, и между ними появляется общий светлый тон.
 * Движение целиком в App.css, здесь только слои, чтобы двигать фигуры отдельно.
 */
export function EchoHello() {
  return (
    <div className="hello" role="img" aria-label="Эхо">
      <span className="hello__glow" />
      <svg className="hello__mark" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <g transform="translate(-7 -6.43) scale(1.14)">
          <g className="hello__adult">
            <g className="hello__lean">
              <circle cx="34" cy="28" r="13" fill="var(--logo-navy)" />
              <path d={ADULT} fill="var(--logo-navy)" />
            </g>
          </g>
          <g className="hello__kid">
            <g className="hello__lean">
              <circle cx="66" cy="28" r="13" fill="var(--logo-teal)" />
              <path d={KID} fill="var(--logo-teal)" />
            </g>
          </g>
          <path className="hello__shared" d={SHARED} fill="var(--logo-shared)" />
        </g>
      </svg>
      <span className="hello__word" aria-hidden="true">
        <i>Э</i><i>Х</i><i>О</i>
      </span>
    </div>
  );
}

/** Знак в белой «плитке» приложения - как на макете главного экрана. */
export function EchoAppIcon({ size = 72 }: { size?: number }) {
  return (
    <div
      className="echo-app-icon"
      style={{ width: size, height: size, borderRadius: size * 0.235 }}
    >
      <EchoMark size={size * 0.76} />
    </div>
  );
}
