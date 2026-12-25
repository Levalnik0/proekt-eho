import { useState, type CSSProperties } from 'react';
import { ClubHost, PodFrame } from '../club/ClubHost';
import { CRITTERS, isGameCode } from '../club/podstavnoy';
import { PodstavnoyGame } from '../club/PodstavnoyGame';
import { Thing } from '../components/Thing';
import { tryUnlockLab } from '../games/lab';

/**
 * Сценарии встреч нужны ведущему, а не детям, поэтому открываются кодом
 * из методической инструкции. Участники вводят четыре цифры - код игры.
 * Это не защита данных, а просто занавес: код живёт в коде приложения,
 * без сервера.
 */
const CLUB_CODE = 'навигатор90';
const UNLOCK_KEY = 'echo.club.unlocked';

function wasUnlocked() {
  try {
    return localStorage.getItem(UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

function tryUnlock(code: string) {
  const ok = code.replace(/\s/g, '').toLowerCase() === CLUB_CODE;
  if (ok) {
    try {
      localStorage.setItem(UNLOCK_KEY, '1');
    } catch {
      // приватный режим - просто не запомнится между визитами
    }
  }
  return ok;
}

type View = 'choose' | 'play' | 'lead' | 'host';

export function ClubScreen({ onBack, onOpenLab, invite }: {
  onBack: () => void;
  onOpenLab: () => void;
  /** Код из QR ведущего: сразу открывает игру */
  invite?: string | null;
}) {
  const [view, setView] = useState<View>('choose');
  const [game, setGame] = useState<string | null>(() => (invite && isGameCode(invite) ? invite : null));
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  if (game) return <PodstavnoyGame code={game} onExit={() => setGame(null)} />;
  if (view === 'host') return <ClubHost onExit={() => setView('choose')} onPlay={setGame} />;

  const open = (next: View) => {
    setCode('');
    setError(false);
    setView(next);
  };

  if (view === 'choose') {
    return (
      <PodFrame
        tab view="choose" back onBack={onBack}
        head={<>
          <h1 className="pod-title club-title">Клуб</h1>
          <div className="bands is-two">
            <button style={{ '--tile': CRITTERS[0].color } as CSSProperties} onClick={() => open('play')}>
              <em>Я играю</em><span>Есть код из 4 цифр</span>
              <Thing of="club/play" />
            </button>
            <button style={{ '--tile': CRITTERS[2].color } as CSSProperties} onClick={() => open(wasUnlocked() ? 'host' : 'lead')}>
              <em>Я веду</em><span>Сценарии встреч</span>
              <Thing of="club/lead" />
            </button>
          </div>
        </>}
      />
    );
  }

  const play = view === 'play';
  const submit = (raw: string) => {
    if (isGameCode(raw)) setGame(raw.trim());
    else if (!play && tryUnlockLab(raw)) onOpenLab();
    else if (!play && tryUnlock(raw)) open('host');
    else setError(true);
  };
  return (
    <PodFrame
      tab view={view} back onBack={() => open('choose')} color={CRITTERS[play ? 0 : 2].color}
      head={
        <form
          id="club-code"
          onSubmit={(e) => {
            e.preventDefault();
            submit(code);
          }}
        >
          <h1 className="pod-h">{play ? 'Введи код игры' : 'Введите код ведущего'}</h1>
          <p className="pod-lead">{play ? 'Его покажет ведущий.' : 'Он есть в методической инструкции.'}</p>
          <input
            className={`code-field${play ? ' is-digits' : ''}`}
            aria-label="Код" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} autoFocus
            inputMode={play ? 'numeric' : 'text'} maxLength={play ? 4 : 30}
            value={code}
            onChange={(e) => {
              const v = play ? e.target.value.replace(/\D/g, '') : e.target.value;
              setCode(v);
              setError(false);
              // Четыре цифры набраны - игра открывается сама
              if (play && isGameCode(v)) submit(v);
            }}
          />
          {error && <p role="alert" className="pod-lead"><b>Не тот код. Ещё раз?</b></p>}
        </form>
      }
      actions={<button type="submit" form="club-code" className="pod-btn">Открыть</button>}
    />
  );
}
