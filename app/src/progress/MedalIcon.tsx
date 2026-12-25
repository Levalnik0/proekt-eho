import type { CSSProperties } from 'react';
import { BADGE_BY_ID } from './badges';
import { MEDAL_STYLE } from './medalGlyphs';

/**
 * Объёмные медали. Картинка медали прозрачная там, где эмаль: под ней лежит
 * заливка цвета темы, поэтому одна картинка подходит ко всем темам.
 *
 * Файлы в assets/medals:
 *   <медаль>.webp       прямо, для медали, которую можно крутить
 *   <медаль>-s.webp     вполоборота, для полки
 *   back[-rare]-<форма> оборот со знаком «Эхо»
 *   fill-<форма>-f/s    где эмаль, body-<форма> - вся медаль целиком
 */
const FILES = import.meta.glob<string>('../assets/medals/*.webp', { eager: true, query: '?url', import: 'default' });
const file = (name: string) => FILES[`../assets/medals/${name}.webp`];

/** «?» на месте скрытых медалей */
export const SECRET_ID = 'secret';

export function medalLook(id: string) {
  const [shape, color] = MEDAL_STYLE[id] ?? ['flower', 0];
  // У скрытых медалей ободок тёмный: видно, что это редкость
  const rare = id === SECRET_ID || Boolean(BADGE_BY_ID[id]?.secret);
  return {
    shape,
    rare,
    front: file(id),
    shelf: file(`${id}-s`),
    back: file(`back${rare ? '-rare' : ''}-${shape}`),
    style: {
      '--medal': `var(--card-${color})`,
      '--fill': `url(${file(`fill-${shape}-f`)})`,
      '--fill-shelf': `url(${file(`fill-${shape}-s`)})`,
      '--body': `url(${file(`body-${shape}`)})`,
    } as CSSProperties,
  };
}

/** Медаль на полке. Закрытая - та же медаль, но как заготовка: без цвета */
export function MedalIcon({ badgeId, locked = false }: { badgeId: string; locked?: boolean }) {
  const look = medalLook(badgeId);
  return (
    <span className={`medal-pic${locked ? ' is-locked' : ''}`} style={look.style} aria-hidden="true">
      <i />
      <img src={look.shelf} alt="" draggable={false} />
    </span>
  );
}
