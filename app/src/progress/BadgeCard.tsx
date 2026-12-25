import { useEffect, useRef, useState } from 'react';
import { useDialog } from '../components/useDialog';
import { BADGE_BY_ID } from './badges';
import { buzz } from '../fx';
import { flyToShelf, MedalStage } from './MedalCoin';

/**
 * Карточка новой медали.
 * Сначала - что получилось хорошо. «Что попробовать» идёт следом
 * и только для взрослых: без похвалы такая строка читается как упрёк.
 */
/**
 * Окно появляется не сразу: иначе оно закрывало результат теста или
 * проверки сообщения, и человек видел его только после «Забрать».
 */
export function BadgeCard(props: { badgeId: string; onClose: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(t);
  }, []);
  // key: если медалей две подряд, вторая вручается заново, а не подменяет картинку
  return ready ? <BadgeCardView key={props.badgeId} {...props} /> : null;
}

function BadgeCardView({ badgeId, onClose }: { badgeId: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const take = () => {
    if (leaving) return;
    flyToShelf(ref.current);
    setLeaving(true);
  };
  useDialog(ref, take);

  // Закрываем после того, как карточка растает
  const done = useRef(onClose);
  done.current = onClose;
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => done.current(), 300);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // Вибрация в тот миг, когда медаль садится на место
  useEffect(() => {
    const t = window.setTimeout(() => buzz('good'), 1100);
    return () => window.clearTimeout(t);
  }, []);

  const badge = BADGE_BY_ID[badgeId];
  if (!badge) return null;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={`badge-pop${leaving ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Медаль: ${badge.title}`}
    >
      <div className="badge-pop__card">
        <MedalStage badgeId={badge.id} party />
        <div className="badge-pop__label">Новая медаль</div>

        <div className="badge-pop__title">{badge.title}</div>
        <p className="badge-pop__reason">{badge.reason}</p>

        <div className="badge-pop__block">
          <b>{badge.role === 'teen' ? 'Что это про тебя' : 'Что это про вас'}</b>
          <span>{badge.strength}</span>
        </div>

        {badge.growth && (
          <div className="badge-pop__block badge-pop__block--try">
            <b>Можно попробовать</b>
            <span>{badge.growth}</span>
          </div>
        )}

        <button className="btn btn--primary btn--wide" onClick={take}>
          Забрать
        </button>
      </div>
    </div>
  );
}
