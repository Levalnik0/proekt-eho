import flagsData from '../data/flags.json';

export type Flag = { id: string; weight: number; title: string; why: string; stems: string[] };
export type Signal = {
  id: string;
  weight: number;
  title: string;
  why: string;
  /** Без проверки «назад» (?<=…): её не понимает Safari до iOS 16.4. Цитата - последняя группа */
  pattern: string;
  /** Для поиска ЗАГЛАВНЫХ регистр важен, для остальных - нет */
  caseSensitive?: boolean;
};
export type Hit = { id: string; title: string; why: string; weight: number; quotes: string[] };

const FLAGS = flagsData.flags as Flag[];
const SIGNALS = (flagsData.signals as Signal[]).map((s) => ({
  ...s,
  re: new RegExp(s.pattern, s.caseSensitive ? 'g' : 'gi'),
}));

/**
 * Приводим слово к сравнимому виду: русский текст пишут как попало -
 * с «ё», без неё, капслоком, с лишними знаками.
 */
// Длина строки не меняется (пробелы и переводы строк заменяются 1 к 1),
// иначе найденное место не совпадёт с местом в исходном тексте и цитата съедет
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/\s/g, ' ');

/** «пapоль» с латинскими буквами: читаем так, как это видит человек */
const LOOKALIKE: Record<string, string> = {
  a: 'а', e: 'е', o: 'о', p: 'р', c: 'с', y: 'у', x: 'х', k: 'к', m: 'м', h: 'н', t: 'т', b: 'в',
};
const unmask = (s: string) =>
  s.replace(/[а-яёa-z]+/gi, (w) =>
    /[а-яё]/i.test(w) && /[a-z]/i.test(w) ? w.replace(/[a-z]/gi, (l) => LOOKALIKE[l.toLowerCase()] ?? l) : w,
  );

/** Домашний вайфай и домофон: пароль и код здесь обычная просьба */
const HOME_CODE = /(вай-?\s?фа|wi-?\s?fi|домофон|подъезд|калитк)/i;

const LETTER = /[a-zа-яё0-9]/;

/**
 * Ищет основу слова с начала слова: «суд» не должно находиться
 * в «обсуждаем». У коротких основ (до 5 букв) после них может быть
 * не больше трёх букв, иначе «приз» найдётся в «признании».
 */
function findStem(text: string, stem: string): number {
  let at = text.indexOf(stem);
  while (at !== -1) {
    if (at === 0 || !LETTER.test(text[at - 1])) {
      if (stem.length > 5) return at;
      let extra = 0;
      while (at + stem.length + extra < text.length && LETTER.test(text[at + stem.length + extra])) extra++;
      if (extra <= 3) return at;
    }
    at = text.indexOf(stem, at + 1);
  }
  return -1;
}

/**
 * Разбор ищет не точные фразы, а КОРНИ слов и структурные признаки.
 * Из-за этого работает на произвольном тексте: «переведи», «перевод»,
 * «переведите» - один и тот же корень «перевед».
 *
 * Чего разбор не умеет: понимать смысл целиком, иронию и контекст.
 * Поэтому в интерфейсе всегда есть чек-лист вопросов, который
 * не зависит от слов.
 */
export function analyse(raw: string): Hit[] {
  const plain = unmask(raw);
  const text = norm(plain);
  if (!text.trim()) return [];
  const homeCode = HOME_CODE.test(raw);

  const hits: Hit[] = [];

  for (const flag of FLAGS) {
    if (homeCode && flag.id === 'ask-credentials') continue;
    const quotes: string[] = [];
    for (const stem of flag.stems) {
      const at = findStem(text, norm(stem));
      if (at === -1) continue;
      const quote = expand(raw, at, norm(stem).length);
      if (quote && !quotes.some((q) => norm(q) === norm(quote))) quotes.push(quote);
      if (quotes.length === 2) break; // двух примеров достаточно, дальше это шум
    }
    if (quotes.length) {
      hits.push({ id: flag.id, title: flag.title, why: flag.why, weight: flag.weight, quotes });
    }
  }

  for (const s of SIGNALS) {
    if (homeCode && (s.id === 'ask-code' || s.id === 'code-digits')) continue;
    s.re.lastIndex = 0;
    const found = [...(s.id === 'mixed-letters' ? raw : plain).matchAll(s.re)]
      .map((m) => {
        const part = m[m.length - 1] ?? m[0];
        const at = (m.index ?? 0) + m[0].lastIndexOf(part);
        return s.id === 'link' ? part.replace(/[.,!?]+$/, '') : wholeWords(plain, at, part.length);
      })
      .filter(Boolean);
    if (found.length) {
      const quotes = [...new Set(found)].slice(0, 2);
      hits.push({ id: s.id, title: s.title, why: s.why, weight: s.weight, quotes });
    }
  }

  // Сначала то, что тревожнее
  return hits.sort((a, b) => b.weight - a.weight);
}

/** Длинная цитата не должна обрываться на полуслове и кончаться запятой */
function wholeWords(source: string, start: number, length: number) {
  let to = start + length;
  while (to < source.length && LETTER.test(source[to].toLowerCase())) to++;
  return source.slice(start, to).trim().replace(/^[\s.,:;-]+|[\s.,:;-]+$/g, '');
}

/**
 * Совпадение по корню дотягиваем до целых слов, иначе в цитате
 * окажется обрубок вроде «бесплатн» и разбор перестанет убеждать.
 */
function expand(source: string, start: number, length: number) {
  const stop = /[\s.,!?;:()«»"'\n]/;
  let from = start;
  let to = start + length;
  while (from > 0 && !stop.test(source[from - 1])) from--;
  while (to < source.length && !stop.test(source[to])) to++;
  return source.slice(from, to).trim();
}

export const CHECKLIST = flagsData.checklist as string[];
export const SAMPLES = flagsData.samples as { label: string; text: string }[];
export const VERDICTS = flagsData.verdicts as {
  min: number;
  tone: 'ok' | 'warn' | 'bad';
  title: string;
  text: string;
}[];
