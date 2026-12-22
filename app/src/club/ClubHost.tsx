import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import qrcode from 'qrcode-generator';
import { useDialog } from '../components/useDialog';
import { buzz } from '../fx';
import { Critter } from './Critter';
import { CRITTERS, newGameCode } from './podstavnoy';
import { HELP, minutesOf, RULES, SCENARIOS, type Card } from './scenarios';
import { useAwake } from './useAwake';
import './podstavnoy.css';

const SAVE_KEY = 'echo.club.host.v1';
const KEEP_MS = 6 * 60 * 60 * 1000;

/** Встреча ведущего: step -1 - план перед началом */
type Meeting = { id: string | null; step: number; until: number; code: string };

function loadMeeting(): Meeting {
  const fresh = { id: null, step: -1, until: 0, code: newGameCode() };
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as (Meeting & { at: number }) | null;
    if (!raw || Date.now() - raw.at > KEEP_MS) return fresh;
    const found = SCENARIOS.find((s) => s.id === raw.id);
    if (raw.id !== 'game' && !found?.steps[raw.step] && raw.step !== -1) return { ...fresh, code: raw.code };
    return { id: raw.id, step: raw.step, until: raw.until, code: raw.code };
  } catch {
    return fresh;
  }
}

/** Рамка экрана: цвет, верхние кнопки, заголовок, фигура и кнопки внизу */
export function PodFrame({ color, tab, back, onBack, onHelp, head, critter, actions, view, children }: {
  color?: string;
  /** Экран-вкладка: внизу остаётся меню приложения */
  tab?: boolean;
  back?: boolean;
  onBack: () => void;
  onHelp?: () => void;
  head: ReactNode;
  critter?: ReactNode;
  actions?: ReactNode;
  view: string;
  children?: ReactNode;
}) {
  const node = (
    <div
      className={`pod${color ? '' : ' is-lobby'}`}
      style={{ '--pod': color ?? '#fff8ea' } as CSSProperties}
    >
      <div className="pod__body" key={view} inert={Boolean(children)}>
        <div className="pod__bar">
          <button onClick={onBack} aria-label={back ? 'Назад' : 'Закрыть'}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d={back ? 'M15 5 8 12l7 7' : 'M6 6l12 12M18 6 6 18'} />
            </svg>
          </button>
          {onHelp && <button onClick={onHelp} aria-label="Памятка ведущему">?</button>}
        </div>
        <div className="pod__head">{head}</div>
        <div className={`pod__stage${critter ? '' : ' is-bare'}`}>
          {critter && <div className="pod__critter">{critter}</div>}
          <div className="pod__actions">{actions}</div>
        </div>
      </div>
      {children}
    </div>
  );
  return tab ? node : createPortal(node, document.querySelector('.app') ?? document.body);
}

function Memo({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onClose);
  return (
    <div className="pod-rules" role="dialog" aria-modal="true" aria-label="Памятка ведущему" ref={ref}>
      <h2>Памятка</h2>
      <ol>{RULES.map((r) => <li key={r}>{r}</li>)}</ol>
      <p className="pod-rules__help">{HELP}</p>
      <button className="pod-btn" onClick={onClose}>Понятно</button>
    </div>
  );
}

function Left({ until }: { until: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const s = Math.max(0, Math.ceil((until - now) / 1000));
  return <span role="timer">{s ? `Осталось ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Пора дальше'}</span>;
}

/** Карточки по одной: слово, ловушка или вопрос. Списков на экране нет. */
function Deck({ cards }: { cards: Card[] }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const card = cards[i];
  const vote = card.options?.length === 3;
  return (
    <div className="deck">
      <div className="deck__card" key={i} aria-live="polite">
        <span className="deck__label">{card.label}</span>
        <b
          className={card.main.length > 14 ? 'deck__main is-long' : 'deck__main'}
          style={{ '--len': Math.max(...card.main.split(' ').map((w) => w.length)) } as CSSProperties}
        >
          {card.main}
        </b>
        {card.options && (
          <ul className={vote ? 'is-vote' : ''}>
            {card.options.map((o, n) => <li key={o}>{vote && <b>{n + 1}</b>}{o}</li>)}
          </ul>
        )}
        {card.answer && (open
          ? <span className="deck__answer">{card.answer}</span>
          : <button className="pod-link" onClick={() => setOpen(true)}>Показать ответ</button>)}
      </div>
      <div className="deck__nav">
        <button disabled={i === 0} aria-label="Предыдущая карточка" onClick={() => { setI(i - 1); setOpen(false); }}>←</button>
        <span>{i + 1} из {cards.length}</span>
        <button
          disabled={i === cards.length - 1} aria-label="Следующая карточка"
          onClick={() => { buzz('tap'); setI(i + 1); setOpen(false); }}
        >→</button>
      </div>
    </div>
  );
}

/** Код игры и QR, который ведёт прямо в неё */
function GameCode({ code }: { code: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(`https://echo-play.ru/#/club?code=${code}`);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return { size: n + 8, path: d };
  }, [code]);
  return (
    <div className="join">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR-код игры" shapeRendering="crispEdges">
        <rect width={size} height={size} fill="#fff" />
        <path d={path} fill="#000" />
      </svg>
      <p>Или echo-play.ru, вкладка «Клуб»</p>
      <b>{code}</b>
    </div>
  );
}

const BANDS = [1, 2, 3];

export function ClubHost({ onExit, onPlay }: { onExit: () => void; onPlay: (code: string) => void }) {
  const [m, setM] = useState<Meeting>(loadMeeting);
  const [memo, setMemo] = useState(false);
  useAwake();
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...m, at: Date.now() }));
    } catch {
      // приватный режим: встреча идёт, просто не переживёт перезапуск
    }
  }, [m]);

  const go = (next: Partial<Meeting>) => {
    buzz('tap');
    setM((x) => ({ ...x, ...next }));
  };
  const scenario = SCENARIOS.find((s) => s.id === m.id);
  const dialog = memo && <Memo onClose={() => setMemo(false)} />;
  const help = () => setMemo(true);

  if (m.id === 'game') {
    return (
      <PodFrame
        view="game" color={CRITTERS[7].color} back onBack={() => go({ id: null })}
        head={<><h1 className="pod-h">Наведите камеру</h1><GameCode code={m.code} /></>}
        actions={<>
          <button className="pod-btn" onClick={() => onPlay(m.code)}>Играть самому</button>
          <button className="pod-btn pod-btn--line" onClick={() => go({ code: newGameCode() })}>Новый код</button>
        </>}
      />
    );
  }

  if (!scenario) {
    return (
      <PodFrame
        view="home" back onBack={onExit} onHelp={help}
        head={<>
          <h1 className="pod-h">Сколько у вас времени?</h1>
          <div className="bands">
            {SCENARIOS.map((s, i) => (
              <button key={s.id} style={{ background: CRITTERS[BANDS[i] - 1].color }} onClick={() => go({ id: s.id, step: -1 })}>
                <b>{minutesOf(s)}</b><span>минут</span><em>{s.title}</em>
                <i style={{ color: `color-mix(in srgb, ${CRITTERS[BANDS[i] - 1].color} 30%, #fff)` }}><Critter n={BANDS[i]} /></i>
              </button>
            ))}
          </div>
        </>}
        actions={<button className="pod-btn" onClick={() => go({ id: 'game' })}>Только «Подставной»</button>}
      >
        {dialog}
      </PodFrame>
    );
  }

  const enter = (step: number) => go({ step, until: Date.now() + scenario.steps[step].minutes * 60000 });

  if (m.step < 0) {
    return (
      <PodFrame
        view="plan" back onBack={() => go({ id: null })} onHelp={help}
        head={<>
          <h1 className="pod-title">{scenario.title}</h1>
          <p className="pod-lead">{scenario.who}</p>
          <ol className="route">
            {scenario.steps.map((s, i) => (
              <li key={s.title}>
                <i style={{ color: CRITTERS[i].color }}><Critter n={i + 1} disguise={s.game} /></i>
                <b>{s.title}</b><span>{s.minutes} мин</span>
              </li>
            ))}
          </ol>
        </>}
        actions={<>
          <button className="pod-btn" onClick={() => enter(0)}>Начать встречу</button>
          <button className="pod-btn pod-btn--line" onClick={help}>Памятка ведущему</button>
        </>}
      >
        {dialog}
      </PodFrame>
    );
  }

  const step = scenario.steps[m.step];
  const next = scenario.steps[m.step + 1];
  return (
    <PodFrame
      view={`${scenario.id}-${m.step}`} color={CRITTERS[m.step].color} back onHelp={help}
      onBack={() => (m.step === 0 ? go({ step: -1 }) : enter(m.step - 1))}
      head={<>
        <div className="steps" role="img" aria-label={`Этап ${m.step + 1} из ${scenario.steps.length}`}>
          {scenario.steps.map((s, i) => (
            <i key={s.title} className={i <= m.step ? 'is-on' : ''} style={{ flexGrow: s.minutes }} />
          ))}
        </div>
        <p className="pod-kicker"><Left until={m.until} /></p>
        <h1 className="pod-h">{step.title}</h1>
        <p className="say">{step.say}</p>
        {step.path && (
          <ol className="path">{step.path.map((p) => <li key={p}>{p}</li>)}</ol>
        )}
        {step.cards && <Deck cards={step.cards} />}
        {step.game && <GameCode code={m.code} />}
      </>}
      critter={step.path && <Critter n={m.step + 1} />}
      actions={<button className="pod-btn" onClick={() => (next ? enter(m.step + 1) : go({ id: null, step: -1 }))}>
        {next ? `Дальше: ${next.title}` : 'Закончить встречу'}
      </button>}
    >
      {dialog}
    </PodFrame>
  );
}
