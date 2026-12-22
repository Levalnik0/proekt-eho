import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../components/useDialog';
import { buzz } from '../fx';
import { sound } from '../sound';
import { Critter } from './Critter';
import {
  CRITTERS, deal, HINTS, loadGame, MAX_PLAYERS, MAX_TABLES, MIN_PLAYERS, QUESTIONS, saveGame, SITUATIONS, type Game,
} from './podstavnoy';
import { useAwake } from './useAwake';
import './podstavnoy.css';

const TALK_MS = 5 * 60 * 1000;
/** Столько держим палец на раскрытии: успевают все, и случайно не откроешь */
const REVEAL_MS = 2200;

const points = (n: number) => (n === 1 ? 'балл' : n >= 2 && n <= 4 ? 'балла' : 'баллов');

/** Пока держишь палец (или пробел), действие идёт; отпустил - остановилось */
function useHold() {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!held) return;
    const stop = () => setHeld(false);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', stop);
    return () => {
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [held]);
  const stop = () => setHeld(false);
  const isKey = (key: string) => key === ' ' || key === 'Enter';
  return {
    held,
    bind: {
      onPointerDown: () => setHeld(true),
      onPointerUp: stop,
      onPointerLeave: stop,
      onPointerCancel: stop,
      onBlur: stop,
      onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
      onKeyDown: (e: { key: string; preventDefault: () => void }) => {
        if (!isKey(e.key)) return;
        e.preventDefault();
        setHeld(true);
      },
      onKeyUp: (e: { key: string }) => {
        if (isKey(e.key)) stop();
      },
    },
  };
}

/** Карточка под крышкой. У подставного она выглядит точно так же, чтобы сосед не догадался. */
function SecretCard({ text, small, onSeen, onHeld }: {
  text: string;
  small?: boolean;
  onSeen?: () => void;
  onHeld?: (held: boolean) => void;
}) {
  const { held, bind } = useHold();
  useEffect(() => {
    onHeld?.(held);
    if (held) onSeen?.();
    // колбэки создаются заново при каждой отрисовке, следим только за пальцем
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [held]);
  return (
    <button className={`pod-secret${small ? ' is-small' : ''}${held ? ' is-held' : ''}`} {...bind}>
      <span className="pod-secret__word" aria-live="polite">{held ? text : ''}</span>
      <span className="pod-secret__lid">{small ? 'Забыл? Держи палец' : 'Держи палец'}</span>
    </button>
  );
}

function Timer({ until }: { until: number }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const over = left === 0;
  useEffect(() => {
    if (over) {
      buzz('good');
      return;
    }
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [over]);
  return (
    <p className="pod-timer" role="timer">
      {over ? 'Время! Голосуем' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}
    </p>
  );
}

function Rules({ onClose, onReseat }: { onClose: () => void; onReseat?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onClose);
  return (
    <div className="pod-rules" role="dialog" aria-modal="true" aria-label="Правила" ref={ref}>
      <h2>Правила</h2>
      <ol>
        <li>Все знают ситуацию, а подставной нет.</li>
        <li>Задавайте вопросы по очереди. Кто ответил, тот спрашивает следующим.</li>
        <li>Отвечай так, чтобы свои поняли, а подставной не догадался.</li>
        <li>Голосуйте пальцем. Больше всего пальцев - значит, пойман.</li>
      </ol>
      <dl>
        <div><dt>Ушёл</dt><dd>подставному 2 балла</dd></div>
        <div><dt>Пойман</dt><dd>остальным по баллу</dd></div>
        <div><dt>Пойман, но угадал ситуацию</dt><dd>балл только ему</dd></div>
      </dl>
      <button className="pod-btn" onClick={onClose}>Понятно</button>
      {onReseat && <button className="pod-btn pod-btn--line" onClick={onReseat}>Сменить место</button>}
    </div>
  );
}

/** Экран игрока: у каждого свой телефон, связи между телефонами нет */
export function PodstavnoyGame({ code, onExit }: { code: string; onExit: () => void }) {
  const [game, setGame] = useState<Game>(() => loadGame(code));
  const [rules, setRules] = useState(false);
  const [seen, setSeen] = useState(false);
  const [peek, setPeek] = useState(false);
  const [ask, setAsk] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const reveal = useHold();
  const body = useRef<HTMLDivElement>(null);
  useAwake();

  const { phase, table, players, me, round, score, gained } = game;
  const go = (next: Partial<Game>) => {
    buzz('tap');
    setGame((g) => ({ ...g, ...next }));
  };

  useEffect(() => saveGame(game), [game]);
  useEffect(() => {
    body.current?.scrollTo(0, 0);
  }, [phase]);

  const { situation, impostor, starter } = deal(code, table, players, round);
  const isImpostor = me === impostor;

  useEffect(() => {
    if (phase !== 'reveal' || !reveal.held || opened) return;
    const id = window.setTimeout(() => {
      setOpened(true);
      buzz('good');
      if (!isImpostor) sound.good();
    }, REVEAL_MS);
    return () => window.clearTimeout(id);
  }, [phase, reveal.held, opened, isImpostor]);

  const startRound = (n: number) => {
    setSeen(false);
    setPick(null);
    setOpened(false);
    setAsk(0);
    go({ round: n, phase: 'card', gained: 0 });
  };
  const finish = (won: number) => {
    if (won) sound.win();
    go({ phase: 'result', gained: won, score: score + won });
  };

  const seated = me > 0 && !['intro', 'table', 'count', 'seat'].includes(phase);
  const afterReveal = ['caught', 'guess', 'result'].includes(phase) || opened;
  const caughtOut = afterReveal && isImpostor;
  // Пока палец на экране, светлеют все телефоны. Потом у всех вернётся цвет, а у подставного - полоски.
  const covered = phase === 'reveal' && !opened && reveal.held;

  let head: ReactNode = null;
  let actions: ReactNode = null;
  let stage: ReactNode = seated ? <Critter n={me} shut={peek || covered} disguise={caughtOut} /> : null;

  if (phase === 'intro') {
    head = (
      <>
        <h1 className="pod-title is-line">Подставной</h1>
        <p className="pod-lead">Все за столом знают ситуацию. Кроме одного. Он делает вид, что в курсе.</p>
        <p className="pod-lead"><b>Вычислите его вопросами.</b></p>
      </>
    );
    stage = (
      <div className="pod-crowd">
        {[4, 1, 8].map((n) => (
          <span key={n} style={{ color: CRITTERS[n - 1].color }}><Critter n={n} disguise={n === 8} /></span>
        ))}
      </div>
    );
    actions = <button className="pod-btn" onClick={() => go({ phase: 'table' })}>Сесть за стол</button>;
  } else if (phase === 'table') {
    head = (
      <>
        <h1 className="pod-h">Какой у вас стол?</h1>
        <div className="pod-nums">
          {Array.from({ length: MAX_TABLES }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              aria-label={`Стол ${n}`}
              style={{ background: CRITTERS[(n - 1) % 8].color }}
              onClick={() => go({ table: n, phase: 'count', round: n === table ? round : 1 })}
            >
              {n}
            </button>
          ))}
        </div>
      </>
    );
  } else if (phase === 'count') {
    head = (
      <>
        <h1 className="pod-h">Сколько вас за столом?</h1>
        <p className="pod-lead">Посчитайте вместе: у всех должно быть одно число.</p>
        <div className="pod-nums is-wide">
          {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => i + MIN_PLAYERS).map((n) => (
            <button key={n} aria-label={`${n} игроков`} style={{ background: CRITTERS[n - MIN_PLAYERS].color }} onClick={() => go({ players: n, phase: 'seat' })}>
              {n}
            </button>
          ))}
        </div>
      </>
    );
  } else if (phase === 'seat') {
    head = (
      <>
        <h1 className="pod-h">Кто ты?</h1>
        <p className="pod-lead">У каждого за столом свой персонаж.</p>
        <div className="pod-table">
          <span className="pod-table__top">{table}</span>
          {CRITTERS.slice(0, players).map((c, i) => {
            const a = (i / players) * 2 * Math.PI - Math.PI / 2;
            return (
              <button
                key={c.name}
                style={{ left: `${50 + 37 * Math.cos(a)}%`, top: `${50 + 38 * Math.sin(a)}%`, color: c.color }}
                onClick={() => go({ me: i + 1, phase: 'check' })}
              >
                <Critter n={i + 1} />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </>
    );
  } else if (phase === 'check') {
    head = (
      <>
        <p className="pod-kicker">Стол {table}, вас {players}</p>
        <h1 className="pod-title">{CRITTERS[me - 1].name}</h1>
        <p className="pod-lead">Покажите телефоны друг другу. Все цвета должны быть разными.</p>
        <div className="pod-round">
          <button aria-label="Предыдущий раунд" disabled={round <= 1} onClick={() => go({ round: round - 1 })}>−</button>
          <span aria-live="polite">Раунд {round}</span>
          <button aria-label="Следующий раунд" onClick={() => go({ round: round + 1 })}>+</button>
        </div>
      </>
    );
    actions = (
      <>
        <button className="pod-btn" onClick={() => startRound(round)}>Все разные, играем</button>
        <button className="pod-btn pod-btn--line" onClick={() => go({ phase: 'seat' })}>Выбрать другого</button>
      </>
    );
  } else if (phase === 'card') {
    head = (
      <>
        <p className="pod-kicker">Раунд {round}</p>
        <h1 className="pod-h">Прикрой экран рукой и посмотри карточку</h1>
        <SecretCard
          text={isImpostor ? 'Ты подставной' : situation}
          onSeen={() => setSeen(true)}
          onHeld={setPeek}
        />
      </>
    );
    actions = seen && !peek && (
      <button className="pod-btn" onClick={() => go({ phase: 'talk', until: Date.now() + TALK_MS })}>
        Все посмотрели
      </button>
    );
  } else if (phase === 'talk') {
    const q = QUESTIONS[(round * 3 + me * 5 + ask) % QUESTIONS.length];
    head = (
      <>
        <p className="pod-kicker">
          {starter === me ? 'Ты начинаешь. Спроси любого' : `Начинает ${CRITTERS[starter - 1].name}`}
        </p>
        <h1 className="pod-h pod-ask">{q}</h1>
        <button className="pod-link" onClick={() => setAsk((n) => n + 1)}>Другой вопрос</button>
        <p className="pod-lead">Кто ответил, тот спрашивает следующим.</p>
        {starter === me && <Timer until={game.until} />}
        <SecretCard small text={isImpostor ? 'Ты подставной' : situation} onHeld={setPeek} />
      </>
    );
    actions = <button className="pod-btn" onClick={() => go({ phase: 'vote' })}>Пора голосовать</button>;
  } else if (phase === 'vote') {
    head = (
      <>
        <h1 className="pod-h">На счёт три покажите пальцем на подставного</h1>
        <p className="pod-lead">Запомните, на кого показало больше всего. Если поровну, подставной ушёл.</p>
      </>
    );
    actions = (
      <>
        <button className="pod-btn" onClick={() => { setOpened(false); go({ phase: 'reveal' }); }}>Показали</button>
        <button className="pod-btn pod-btn--line" onClick={() => go({ phase: 'talk' })}>Ещё поговорим</button>
      </>
    );
  } else if (phase === 'reveal') {
    head = opened ? (
      <div className="pod-in" role="status">
        <h1 className="pod-title">{isImpostor ? 'Это был ты' : 'Ты свой'}</h1>
        <p className="pod-lead">
          {isImpostor ? 'Весь стол видит. Тебя вычислили?' : 'Чей телефон стал полосатым? Его и вычислили?'}
        </p>
      </div>
    ) : (
      <div className={reveal.held ? 'pod-away' : ''}>
        <h1 className="pod-h">Телефоны на стол, экраном вверх</h1>
        <p className="pod-lead">Все вместе нажмите и держите. Один телефон станет полосатым.</p>
      </div>
    );
    actions = opened ? (
      <>
        <button className="pod-btn" onClick={() => go({ phase: isImpostor ? 'guess' : 'caught' })}>
          Да, пойман
        </button>
        <button className="pod-btn pod-btn--line" onClick={() => finish(isImpostor ? 2 : 0)}>Нет, ушёл</button>
      </>
    ) : (
      <button className="pod-btn pod-btn--hold" {...reveal.bind}>Держи</button>
    );
  } else if (phase === 'caught') {
    head = (
      <>
        <h1 className="pod-h">Последний шанс подставного</h1>
        <p className="pod-lead">Он выбирает ситуацию на своём телефоне. Не подсказывайте.</p>
      </>
    );
    actions = (
      <>
        <button className="pod-btn" onClick={() => finish(1)}>Не угадал</button>
        <button className="pod-btn pod-btn--line" onClick={() => finish(0)}>Угадал</button>
      </>
    );
  } else if (phase === 'guess') {
    stage = null;
    head = (
      <>
        <h1 className="pod-h">Последний шанс. О чём все говорили?</h1>
        <div className="pod-list">
          {SITUATIONS.map((s) => (
            <button key={s} aria-pressed={pick === s} onClick={() => setPick(s)}>{s}</button>
          ))}
        </div>
      </>
    );
    actions = pick && (
      <button className="pod-btn" onClick={() => finish(pick === situation ? 1 : 0)}>Это она</button>
    );
  } else {
    head = (
      <>
        <p className="pod-kicker">
          {isImpostor && pick ? (pick === situation ? 'Угадал! Скажи столу' : 'Мимо. Скажи столу') : 'Ситуация была'}
        </p>
        <h1 className="pod-h">{situation}</h1>
        <p className="pod-lead">{HINTS[situation]}</p>
        <p className="pod-score">
          <b>{score}</b>
          <span>{points(score)}{gained > 0 && `, +${gained} сейчас`}</span>
        </p>
      </>
    );
    actions = (
      <>
        <button className="pod-btn" onClick={() => startRound(round + 1)}>Раунд {round + 1}</button>
        <button className="pod-btn pod-btn--line" onClick={onExit}>Закончить</button>
      </>
    );
  }

  const back = ({ table: 'intro', count: 'table', seat: 'count' } as const)[phase as 'table' | 'count' | 'seat'];

  return createPortal(
    <div
      className={`pod${seated ? '' : ' is-lobby'}${caughtOut ? ' is-odd' : ''}${covered ? ' is-covered' : ''}`}
      style={{ '--pod': seated ? CRITTERS[me - 1].color : '#fff8ea' } as CSSProperties}
    >
      <div className="pod__cover" />
      <div className="pod__stripes" />
      <div className="pod__body" ref={body} inert={rules}>
        <div className="pod__bar">
          <button onClick={back ? () => go({ phase: back }) : onExit} aria-label={back ? 'Назад' : 'Выйти из игры'}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d={back ? 'M15 5 8 12l7 7' : 'M6 6l12 12M18 6 6 18'} />
            </svg>
          </button>
          <button onClick={() => setRules(true)} aria-label="Правила">?</button>
        </div>
        <div className="pod__head" key={phase}>{head}</div>
        <div className={`pod__stage${stage ? '' : ' is-bare'}`}>
          {stage && <div className="pod__critter">{stage}</div>}
          <div className="pod__actions">{actions}</div>
        </div>
      </div>
      {rules && (
        <Rules
          onClose={() => setRules(false)}
          onReseat={seated ? () => { setRules(false); go({ phase: 'table' }); } : undefined}
        />
      )}
    </div>,
    document.querySelector('.app') ?? document.body,
  );
}
