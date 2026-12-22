/**
 * «Подставной» - игра для живой встречи. Телефоны не связаны между собой:
 * роли вычисляются из кода, номера стола и номера раунда, поэтому у всех
 * за столом получается одинаковый расклад без сервера и интернета.
 */
export const SITUATIONS = [
  'Розыгрыш скина',
  'Продажа аккаунта',
  'Подработка в интернете',
  'Сбор на подарок',
  'Новый друг в игре',
  'Код из СМС',
  'Звонок из «банка»',
  'Голосование за конкурс',
  'Взломанная страница друга',
  'Бесплатная подписка',
  'Билеты на концерт с рук',
  'Посылка с доплатой',
  'Опрос за деньги',
  'Магазин с огромной скидкой',
];

/** Одна подсказка к каждой ситуации: её видят все, когда раунд уже окончен */
export const HINTS: Record<string, string> = {
  'Розыгрыш скина': 'Чтобы отдать настоящий приз, пароль и код не нужны.',
  'Продажа аккаунта': 'Прежний владелец может вернуть аккаунт себе даже после оплаты.',
  'Подработка в интернете': 'Просят заплатить, чтобы начать работать? Это развод.',
  'Сбор на подарок': 'Проще спросить про сбор лично, чем поверить сообщению в чате.',
  'Новый друг в игре': 'Другу не нужен твой пароль, код или деньги.',
  'Код из СМС': 'Код - это ключ от аккаунта. Поддержка его не спрашивает.',
  'Звонок из «банка»': 'Можно положить трубку и самому набрать номер с карты.',
  'Голосование за конкурс': 'Просят войти в аккаунт, чтобы проголосовать? Страница может быть поддельной.',
  'Взломанная страница друга': 'Спроси то, что знает только он.',
  'Бесплатная подписка': 'Если для бесплатного просят карту, деньги могут списать позже.',
  'Билеты на концерт с рук': 'Фото билета легко подделать, а перевод трудно вернуть.',
  'Посылка с доплатой': 'Проверяй доплату в приложении доставки, а не по ссылке из сообщения.',
  'Опрос за деньги': 'Сначала обещают выплату, потом просят «комиссию».',
  'Магазин с огромной скидкой': 'Посмотри на адрес сайта: в подделке часто изменена одна буква.',
};

/** Готовые вопросы: все о ситуации, ни один не просит рассказать о себе */
export const QUESTIONS = [
  'Кто тут пишет первым?',
  'Что от человека хотят?',
  'Сколько времени дают подумать?',
  'Это чаще в чате или по звонку?',
  'Если бы это был фильм, то какой жанр?',
  'На сколько из 10 это похоже на правду?',
  'Какой смайлик тут точно поставят?',
  'Что тут подозрительнее всего?',
  'Чем тут заманивают?',
  'Это больше похоже на просьбу или на подарок?',
  'Какого цвета эта ситуация?',
  'Кто тут торопится?',
  'Что будет, если ответить «нет»?',
  'Это быстро или надолго?',
];

/** Восемь игроков стола: у каждого своя форма и свой цвет, чтобы различать и без цвета */
export const CRITTERS = [
  { name: 'Круг', color: '#ff7350' },
  { name: 'Кубик', color: '#ffc93c' },
  { name: 'Клин', color: '#5cbcff' },
  { name: 'Цветок', color: '#ff8fc6' },
  { name: 'Капля', color: '#3fd2ae' },
  { name: 'Звезда', color: '#b094ff' },
  { name: 'Облако', color: '#bccbdc' },
  { name: 'Арка', color: '#b3de4d' },
];

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 8;
export const MAX_TABLES = 12;

export function isGameCode(raw: string): boolean {
  return /^[1-9]\d{3}$/.test(raw.trim());
}

export function newGameCode(): string {
  return String(1000 + Math.floor(Math.random() * 9000));
}

/** Повторяемые «случайные» числа: одна и та же строка всегда даёт один ряд */
function seeded(key: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Deal = { situation: string; impostor: number; starter: number };

/** Расклад стола: ситуации не повторяются, пока не закончится весь список */
export function deal(code: string, table: number, players: number, round: number): Deal {
  const order = [...SITUATIONS];
  const rnd = seeded(`${code}:${table}`);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const who = seeded(`${code}:${table}:${round}:who`);
  const first = seeded(`${code}:${table}:${round}:first`);
  return {
    situation: order[(round - 1) % order.length],
    impostor: 1 + Math.floor(who() * players),
    starter: 1 + Math.floor(first() * players),
  };
}

export type Phase =
  | 'intro' | 'table' | 'count' | 'seat' | 'check'
  | 'card' | 'talk' | 'vote' | 'reveal' | 'caught' | 'guess' | 'result';

export type Game = {
  code: string;
  phase: Phase;
  table: number;
  players: number;
  me: number;
  round: number;
  score: number;
  gained: number;
  /** Когда заканчивается разговор, мс */
  until: number;
};

const SAVE_KEY = 'echo.pod.v1';
const KEEP_MS = 6 * 60 * 60 * 1000;

/** Телефон погас или приложение закрылось: игра продолжится с того же места */
export function loadGame(code: string): Game {
  const fresh: Game = {
    code, phase: 'intro', table: 1, players: 6, me: 0, round: 1, score: 0, gained: 0, until: 0,
  };
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as (Game & { at: number }) | null;
    if (!raw || raw.code !== code || Date.now() - raw.at > KEEP_MS) return fresh;
    const { at: _at, ...saved } = raw;
    const game = { ...fresh, ...saved };
    // Раскрытие начинаем заново: оно должно случиться у всех одновременно
    return game.phase === 'reveal' ? { ...game, phase: 'vote' } : game;
  } catch {
    return fresh;
  }
}

export function saveGame(game: Game) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...game, at: Date.now() }));
  } catch {
    // приватный режим: игра идёт, просто не переживёт перезапуск
  }
}
