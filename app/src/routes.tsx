import type { CSSProperties } from 'react';

/**
 * Цвет карточки берётся из палитры выбранной темы (--card-0 … --card-6 в
 * theme.css), поэтому карточки перекрашиваются вместе с приложением.
 */
const TILE_COLORS = 7;

/** С какого цвета начинается раздел: чтобы все они не открывались одинаково */
const FIRST_COLOR: Record<string, number> = { stories: 4, tests: 2, parents: 5, understand: 3 };
export const tileStyle = (index: number, section = ''): CSSProperties => ({
  ['--tile' as string]: `var(--card-${(index + (FIRST_COLOR[section] ?? 0)) % TILE_COLORS})`,
});

export type SectionId = 'games' | 'stories' | 'tests' | 'parents' | 'understand';

/** Что можно запустить внутри раздела */
export type Activity = {
  route: string;
  /**
   * Одно-два слова. На экране выбора читать нечего, только нажимать:
   * подписей, меток и описаний здесь нарочно нет, глаза не должны разбегаться.
   */
  label: string;
  kind: 'quest' | 'mirror' | 'test' | 'game' | 'coop' | 'offline' | 'checker' | 'section';
};

export type Section = {
  id: SectionId;
  title: string;
  activities: Activity[];
};

export const SECTIONS: Section[] = [
  {
    id: 'games',
    title: 'Игры',
    activities: [
      { route: 'game/swipe', label: 'Развод или нет?', kind: 'game' },
      // Игры на отдельной странице (рамка в App.tsx): теперь открыты всем,
      // без кода. Лучшие стоят выше: их дети называют «самыми моими»
      { route: 'game/lab/glitch', label: 'Glitch', kind: 'game' },
      { route: 'game/lab/imp', label: 'Самозванец', kind: 'game' },
      { route: 'game/lab/safe', label: 'Сейф на двоих', kind: 'game' },
      { route: 'game/lab/race', label: 'Автодром слов', kind: 'game' },
      { route: 'game/lab/filter', label: 'Ночная почта', kind: 'game' },
      { route: 'game/slang', label: 'Сленг-блиц', kind: 'game' },
      { route: 'game/lab/detective', label: 'Детектив', kind: 'game' },
      { route: 'game/lab/net', label: 'Сеть', kind: 'game' },
      { route: 'game/lab/windows', label: 'Окна', kind: 'game' },
    ],
  },
  {
    id: 'stories',
    title: 'Истории',
    activities: [
      { route: 'quest/new-contact', label: 'Новый контакт', kind: 'quest' },
      { route: 'quest/easy-job', label: 'Лёгкий заработок', kind: 'quest' },
      { route: 'quest/too-much-known', label: 'Слишком много знают', kind: 'quest' },
      { route: 'quest/own-people', label: 'Свои', kind: 'quest' },
    ],
  },
  {
    id: 'tests',
    title: 'Кто ты?',
    activities: [
      { route: 'test/trust-scale', label: 'Шкала доверия', kind: 'test' },
      { route: 'test/pressure', label: 'Давление', kind: 'test' },
      { route: 'test/recognition', label: 'Признание', kind: 'test' },
      { route: 'mirror/teen', label: 'Угадай взрослого', kind: 'mirror' },
    ],
  },
  {
    // Не «типы контента», а ситуации: родитель приходит с вопросом,
    // а не за курсом. Сообщение, тревога, желание понять.
    id: 'parents',
    title: 'Родителям',
    activities: [
      { route: 'check-message', label: 'Проверить сообщение', kind: 'checker' },
      { route: 'crisis-protocol', label: 'Что делать сейчас', kind: 'checker' },
      { route: 'understand', label: 'Понять ребёнка', kind: 'section' },
    ],
  },
  {
    id: 'understand',
    title: 'Понять ребёнка',
    activities: [
      { route: 'quest/day-in-life', label: 'День из жизни', kind: 'quest' },
      { route: 'mirror/adult', label: 'Угадай ребёнка', kind: 'mirror' },
      { route: 'test/reaction-style', label: 'Стиль реакции', kind: 'test' },
      { route: 'test/digital-trust', label: 'Цифровое доверие', kind: 'test' },
      { route: 'test/generation-language', label: 'Язык поколений', kind: 'test' },
    ],
  },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<
  SectionId,
  Section
>;

/**
 * «Клуб» - отдельная вкладка, а не плитка у родителей: код от ведущего
 * вводят и дети, и взрослые на очной встрече, искать его некогда.
 */
export type Tab = 'home' | 'club' | 'profile' | 'settings';
export const TABS: Tab[] = ['home', 'club', 'profile', 'settings'];
export const TAB_LABEL: Record<Tab, string> = {
  home: 'Главная',
  club: 'Клуб',
  profile: 'Медали',
  settings: 'Настройки',
};
