import { useRef, useState } from 'react';
import { useDialog } from '../components/useDialog';
import { BADGES, BADGE_BY_ID, type Badge } from '../progress/badges';
import { useProgress } from '../progress/useProgress';
import { MedalCoin, MedalStage } from '../progress/MedalCoin';
import { MedalIcon, SECRET_ID } from '../progress/MedalIcon';

/** Медалей на одной полке */
const IN_ROW = 3;

/**
 * Одна полка медалей на всех. Переключателя «подросток / взрослый» больше
 * нет: ролей в приложении нет, а делить полку значило прятать половину.
 * Полученные медали идут первыми, чтобы сразу было видно, что уже есть.
 */
export function ProfileScreen() {
  const { progress } = useProgress();
  const [open, setOpen] = useState<string | null>(null);

  // Свежая медаль первой: за ней сюда и заходят
  const earned = progress.badges.map((id) => BADGE_BY_ID[id]).filter(Boolean).reverse();
  const rest = BADGES.filter((b) => !progress.badges.includes(b.id));
  // Скрытые медали не показываем заранее - их интереснее найти
  const closed = rest.filter((b) => !b.secret);
  const secretsLeft = rest.length - closed.length;
  // Полка всегда целая, даже если на последней медалей меньше
  const onShelf = earned.length + closed.length + (secretsLeft ? 1 : 0);
  const gaps = (IN_ROW - (onShelf % IN_ROW)) % IN_ROW;

  const detail = open ? BADGE_BY_ID[open] : null;

  return (
    <div className="screen screen--medals">
      <header className="medal-hero">
        <div className="medal-hero__text">
          <h1>Медали</h1>
          <p>
            <b>{earned.length}</b> из {BADGES.length}
          </p>
          <div className="medal-hero__bar" aria-hidden="true">
            <i style={{ width: `${(earned.length / BADGES.length) * 100}%` }} />
          </div>
          {secretsLeft > 0 && <span>Есть скрытые</span>}
        </div>
        <MedalCoin key={earned[0]?.id} badgeId={earned[0]?.id ?? SECRET_ID} enter="turn" />
      </header>

      <ul className="medals stagger">
        {earned.map((b) => (
          <li key={b.id}>
            <button className="medal is-got" onClick={() => setOpen(b.id)}>
              <MedalIcon badgeId={b.id} />
              <span className="medal__title">{b.title}</span>
            </button>
          </li>
        ))}
        {closed.map((b) => (
          <li key={b.id}>
            {/* Ни названия, ни условия: за что медаль, догадываются сами по рисунку */}
            <div className="medal" role="img" aria-label="Закрытая медаль">
              <MedalIcon badgeId={b.id} locked />
            </div>
          </li>
        ))}
        {secretsLeft > 0 && (
          <li>
            <div className="medal medal--secret">
              <MedalIcon badgeId={SECRET_ID} locked />
              <span className="medal__title">Скрытых: {secretsLeft}</span>
            </div>
          </li>
        )}
        {Array.from({ length: gaps }, (_, i) => (
          <li key={`gap-${i}`} aria-hidden="true">
            <div className="medal">
              <span className="medal-pic" />
            </div>
          </li>
        ))}
      </ul>

      {detail && (
        <DetailDialog
          detail={detail}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

/** Окно с описанием полученной медали; закрывается по Esc, кнопке и нажатию на фон */
function DetailDialog({
  detail,
  onClose,
}: {
  detail: Badge;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onClose);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="badge-pop"
      role="dialog"
      aria-modal="true"
      aria-label={`Медаль: ${detail.title}`}
      onClick={onClose}
    >
      <div className="badge-pop__card" onClick={(e) => e.stopPropagation()}>
        <MedalStage badgeId={detail.id} />
        <div className="badge-pop__title">{detail.title}</div>
        <p className="badge-pop__reason">{detail.reason}</p>
        <div className="badge-pop__block">
          <b>{detail.role === 'teen' ? 'Что это про тебя' : 'Что это про вас'}</b>
          <span>{detail.strength}</span>
        </div>
        {detail.growth && (
          <div className="badge-pop__block badge-pop__block--try">
            <b>Можно попробовать</b>
            <span>{detail.growth}</span>
          </div>
        )}
        <button className="btn btn--primary btn--wide" onClick={onClose}>
          Понятно
        </button>
      </div>
    </div>
  );
}
