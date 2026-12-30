import type { CSSProperties } from 'react';
import { labUnlocked } from '../games/lab';
import { labGameOfDay, labRank } from '../games/labRank';
import { IconBack } from '../components/icons';
import { Thing } from '../components/Thing';
import { buzz } from '../fx';
import { useProgress } from '../progress/useProgress';
import { tileStyle, type Section } from '../routes';

/**
 * Раздел: сетка плиток, а не список. На каждой плитке предмет и название
 * из одного-двух слов. Подписей вроде «Переписка с выборами · 4 финала»
 * здесь больше нет: они только мешали выбрать, да ещё и подсказывали
 * развязку заранее.
 */
export function SectionScreen({
  section,
  onBack,
  onOpen,
}: {
  section: Section;
  onBack: () => void;
  onOpen: (route: string) => void;
}) {
  const { progress } = useProgress();
  const activities = section.activities.filter((a) => !a.route.startsWith('game/lab/') || labUnlocked());
  // Звание и игра дня есть только у раздела «Игры», и только когда игры открыты
  const rank = section.id === 'games' && labUnlocked() ? labRank() : null;
  const today = rank ? labGameOfDay() : null;

  // Сколько клеток займёт сетка на компьютере: широкие карточки считаются за две.
  // По этому числу берём 3 или 4 колонки, чтобы последний ряд не был с дыркой
  const cells = activities.length + (activities.length % 2 === 0 ? 2 : 1);
  // На большом окне сетка заполняет всю высоту: рядов должно быть хотя бы два
  const wide = cells <= 4 ? 2 : cells % 4 === 0 ? 4 : 3;
  const grid = {
    '--cols': cells % 3 === 0 ? 3 : 4,
    '--cols-xl': wide,
    '--rows-xl': Math.ceil(cells / wide),
  } as CSSProperties;

  /** Пройденное помечаем галочкой: видно, что осталось */
  const isDone = (route: string) => {
    if (route.startsWith('test/')) return Boolean(progress.tests[route.slice(5)]);
    if (route.startsWith('quest/')) return Boolean(progress.runs[route.slice(6)]);
    if (route === 'coop/48') return Boolean(progress.coop);
    return false;
  };

  return (
    <div className="screen screen--section">
      <div className="topbar">
        <button className="topbar__back" onClick={onBack} aria-label="Назад">
          <IconBack size={22} />
        </button>
        <h1 className="topbar__title">{section.title}</h1>
        <span className="topbar__spacer" />
      </div>

      {rank && (
        <div className="rank-card">
          <div className="rank-card__row">
            <b>{rank.name}</b>
            <span>{rank.next ? `до звания «${rank.next}» ещё ${rank.left}` : 'высшее звание'}</span>
          </div>
          <div className="rank-card__bar" role="img" aria-label={`Опыт: ${rank.xp}`}>
            <i style={{ width: `${rank.percent}%` }} />
          </div>
          <p>Опыт дают за каждую партию, даже неудачную. За игру дня дают вдвое больше.</p>
        </div>
      )}

      <ul className="tiles tiles--section stagger" style={grid}>
        {activities.map((a, index) => {
          // Первая карточка во всю ширину, а если остаётся одна лишняя,
          // то и последняя: сетка не выглядит одинаковой и без дырок
          const wide = index === 0 || (activities.length % 2 === 0 && index === activities.length - 1);
          return (
            <li key={a.route} className={wide ? 'is-wide' : undefined}>
              <button
                className="tile"
                style={tileStyle(index, section.id)}
                onClick={() => {
                  buzz('tap');
                  onOpen(a.route);
                }}
              >
                <Thing of={a.route} />
                <span className="tile__label">{a.label}</span>
                {a.route === today && <span className="tile__x2" role="img" aria-label="сегодня вдвое больше опыта">×2</span>}
                {isDone(a.route) && (
                  <span className="tile__done" role="img" aria-label="пройдено">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="m5 12.5 4.5 4.5L19 7.5"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
