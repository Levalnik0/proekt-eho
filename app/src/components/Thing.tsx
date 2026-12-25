import type { CSSProperties } from 'react';

/**
 * Объёмные предметы на карточках: у каждой игры, истории и теста свой.
 * По предмету карточку узнают, ещё не прочитав название.
 *
 * Картинки квадратные, с прозрачным фоном: тень ложится на цвет самой
 * карточки, поэтому одна картинка подходит ко всем темам. «Пол», на котором
 * стоит предмет, у всех на одной высоте.
 */
const FILES = import.meta.glob<string>('../assets/things/*.webp', { eager: true, query: '?url', import: 'default' });

/** Адрес карточки → имя картинки */
const THINGS: Record<string, string> = {
  hero: 'hero',
  // Главная
  games: 'games',
  stories: 'stories',
  tests: 'tests',
  parents: 'parents',
  'coop/48': 'coop',
  // Игры
  'game/swipe': 'swipe',
  'game/lab/glitch': 'glitch',
  'game/lab/imp': 'imp',
  'game/lab/safe': 'safe',
  'game/lab/race': 'race',
  'game/lab/filter': 'filt',
  'game/slang': 'slang',
  'game/lab/detective': 'detective',
  'game/lab/net': 'net',
  'game/lab/windows': 'windows',
  // Истории: только завязка, без намёка на финал
  'quest/new-contact': 'contact',
  'quest/easy-job': 'easyjob',
  'quest/too-much-known': 'known',
  'quest/own-people': 'own',
  // Кто ты?
  'test/trust-scale': 'trust',
  'test/pressure': 'pressure',
  'test/recognition': 'recogn',
  'mirror/teen': 'guessbig',
  // Родителям и «Понять ребёнка»
  'check-message': 'check',
  'crisis-protocol': 'crisis',
  understand: 'bulb',
  'quest/day-in-life': 'clock',
  'mirror/adult': 'guesskid',
  'test/reaction-style': 'react',
  'test/digital-trust': 'lock',
  'test/generation-language': 'book',
  // Клуб
  'club/play': 'pawns',
  'club/lead': 'compass',
  'club/short': 'hourglass',
  'club/kids': 'dice',
  'club/together': 'coop',
};

/** Низкие предметы показываем крупнее, широкие мельче, чтобы не касались краёв */
const ZOOM: Record<string, number> = { games: 1.18, coop: 1.1, detective: 1.12, race: 1.06, own: 0.9, imp: 0.95 };

/** Для читалок с экрана картинка не нужна: рядом всегда есть название */
export function Thing({ of }: { of: string }) {
  const name = THINGS[of];
  return (
    <img
      className="thing" src={FILES[`../assets/things/${name}.webp`]} alt="" draggable={false}
      style={ZOOM[name] ? ({ '--zoom': ZOOM[name] } as CSSProperties) : undefined}
    />
  );
}
