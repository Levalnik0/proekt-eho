import { useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../components/useDialog';
import { useProgress } from '../progress/useProgress';
import { BadgeCard } from '../progress/BadgeCard';
import glossary from '../data/glossary.json';

type Term = { forms: string[]; title: string; text: string; note: string };

const TERMS = glossary.terms as Term[];

/** Словоформа → термин. Ключ - форма с пробелами, приведёнными к одному. */
const BY_FORM = new Map<string, Term>();
const ALL_FORMS: string[] = [];
for (const term of TERMS) {
  for (const form of term.forms) {
    BY_FORM.set(form.toLowerCase().replace(/\s+/g, ' '), term);
    ALL_FORMS.push(form);
  }
}
// Длинные формы - в т.ч. из нескольких слов вроде «цифровой след» -
// проверяем раньше коротких, чтобы фраза не распалась на одно слово.
ALL_FORMS.sort((a, b) => b.length - a.length);

/**
 * Границы слова строим сами, а не через \b: в JS \b завязан на \w,
 * а кириллица в \w не входит - \bскинь\b никогда не совпадёт.
 * Формы ищем точным совпадением (а не разбиением текста на токены),
 * чтобы поддержать и словосочетания из нескольких слов.
 */
const NOT_WORD_CHAR = 'А-Яа-яЁёA-Za-z0-9_';
const escapeForm = (f: string) =>
  f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
// Проверку «назад» (?<!…) не используем: Safari до iOS 16.4 её не понимает,
// и всё приложение на таком айфоне не открывалось. Символ перед словом
// берём в первую группу, само слово во вторую.
const WORD = new RegExp(
  `(^|[^${NOT_WORD_CHAR}])(${ALL_FORMS.map(escapeForm).join('|')})(?![${NOT_WORD_CHAR}])`,
  'gi',
);

/**
 * Подсвечивает сленг в тексте: тап по слову открывает объяснение.
 *
 * Смысл механики - не «обучить родителя молодёжному языку».
 * Взрослый сам решает, что ему непонятно, и сам это открывает:
 * никто не объясняет ему то, о чём он не спрашивал.
 */
export function Glossed({ text }: { text: string }) {
  const [open, setOpen] = useState<Term | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);
  const { award } = useProgress();

  function reveal(term: Term) {
    setOpen(term);
    const given = award(['translator']);
    if (given.length) setFresh(given);
  }

  const parts = useMemo<ReactNode[]>(() => {
    const out: ReactNode[] = [];
    let last = 0;
    let match: RegExpExecArray | null;
    WORD.lastIndex = 0;
    while ((match = WORD.exec(text))) {
      const word = match[2];
      const at = match.index + match[1].length;
      const term = BY_FORM.get(word.toLowerCase().replace(/\s+/g, ' '));
      if (!term) continue;
      if (at > last) out.push(text.slice(last, at));
      out.push(
        <button
          key={`${at}-${word}`}
          className="gloss"
          onClick={() => reveal(term)}
          aria-label={`Что значит «${word}»`}
        >
          {word}
        </button>,
      );
      last = at + word.length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <>
      {parts}

      {open && createPortal(<GlossSheet term={open} onClose={() => setOpen(null)} />, document.body)}

      {/* Медаль ждёт, пока закроют словарь: два окна разом сбивают с толку */}
      {!open &&
        fresh.length > 0 &&
        createPortal(
          <BadgeCard badgeId={fresh[0]} onClose={() => setFresh((p) => p.slice(1))} />,
          document.body,
        )}
    </>
  );
}

/** Окно с объяснением слова; закрывается по Esc, кнопке и нажатию на фон */
function GlossSheet({ term, onClose }: { term: Term; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onClose);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="sheet"
      role="dialog"
      aria-modal="true"
      aria-label={`Слово: ${term.title}`}
      onClick={onClose}
    >
      <div className="sheet__card" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__grip" />
        <div className="sheet__title">{term.title}</div>
        <p className="sheet__text">{term.text}</p>
        <div className="sheet__note">{term.note}</div>
        <button className="btn btn--wide" onClick={onClose}>
          Понятно
        </button>
      </div>
    </div>
  );
}
