import { IconBack } from '../components/icons';

/**
 * «Что делать прямо сейчас» - протокол для взрослого, который заметил
 * тревожные признаки (не только денежные - любую схему из приложения).
 *
 * Важно: перед публикацией нужно проверить номер телефона доверия
 * и указать контакт школьного психолога.
 */
const DONT = [
  'Не отбирать телефон и не читать переписку без ребёнка - это закрывает разговор, а не открывает его.',
  'Не кричать и не устраивать допрос с порога.',
  'Не говорить «я же говорил(а)» - это про вас, а не про него.',
];

const SAY_FIRST = [
  {
    title: 'Не вопрос-ловушка, а открытая дверь',
    text: '«Я кое-что заметил(а) и беспокоюсь. Можем поговорить?» - вместо «Что это значит?!» или «Признавайся».',
  },
  {
    title: 'Сначала послушать, потом спрашивать',
    text: 'Дайте договорить до конца, даже если ответ уже понятен. Вопросы - после, не вместо.',
  },
];

/** Что делать, если беда уже случилась: деньги, аккаунт, шантаж */
const AFTER = [
  {
    title: 'Деньги ушли с карты',
    text: 'Позвоните в банк по номеру на обороте карты и попросите заблокировать её. Чем быстрее, тем больше шансов вернуть деньги.',
  },
  {
    title: 'Сохраните переписку',
    text: 'Сделайте скриншоты и ничего не удаляйте: они понадобятся банку и полиции.',
  },
  {
    title: 'Взломан аккаунт в игре',
    text: 'Нажмите «Пожаловаться» у этого игрока и напишите в поддержку игры. Смените пароль и включите двойную защиту.',
  },
  {
    title: 'Шантаж или угрозы',
    text: 'Не платите и не отвечайте. Сохраните сообщения и звоните 112. Ребёнок ни в чём не виноват.',
  },
];

const CONTACTS = [
  {
    title: 'Детский телефон доверия',
    value: '8-800-2000-122',
    href: 'tel:88002000122',
    note: 'Круглосуточно и бесплатно, по всей России - для детей и для взрослых.',
  },
  {
    title: 'Экстренные службы',
    value: '112',
    href: 'tel:112',
    note: 'Если ребёнку или кому-то рядом угрожает опасность прямо сейчас, или есть шантаж.',
  },
  {
    title: 'Школьный психолог или классный руководитель',
    value: 'Контакт подскажут в школе',
    note: 'Тот, кто видит ребёнка каждый день - часто быстрее заметит остальное.',
  },
];

export function CrisisScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen screen--read screen--columns">
      <div className="topbar">
        <button className="topbar__back" onClick={onBack} aria-label="Назад">
          <IconBack size={22} />
        </button>
        <h1 className="topbar__title">Что делать прямо сейчас</h1>
        <span className="topbar__spacer" />
      </div>

      <p className="section-lead">
        Если вы заметили тревожные признаки из квестов - у ребёнка в переписке или в поведении -
        вот с чего начать, по шагам.
      </p>

      <h2 className="section-title">Что не делать сразу</h2>
      <ul className="section-points">
        {DONT.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>

      <h2 className="section-title">Что сказать первым делом</h2>
      <ul className="program">
        {SAY_FIRST.map((s) => (
          <li key={s.title}>
            <b className="program__title">{s.title}</b>
            <span className="program__text">{s.text}</span>
          </li>
        ))}
      </ul>

      <h2 className="section-title">Если уже случилось</h2>
      <ul className="program">
        {AFTER.map((s) => (
          <li key={s.title}>
            <b className="program__title">{s.title}</b>
            <span className="program__text">{s.text}</span>
          </li>
        ))}
      </ul>

      <h2 className="section-title">Куда обратиться</h2>
      <div className="panel">
        {CONTACTS.map((c) => (
          <div className="panel__row crisis__contact" key={c.title}>
            <div>
              <span>{c.title}</span>
              <p className="crisis__contact-note">{c.note}</p>
            </div>
            {c.href ? (
              <a className="crisis__call" href={c.href}>
                {c.value}
              </a>
            ) : (
              <b>{c.value}</b>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
