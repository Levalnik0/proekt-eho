/** Иконки интерфейса. Все - в квадрате 24×24, без внешних библиотек. */

type IconProps = { size?: number; className?: string };

/** Незамкнутое кольцо-прогресс - «Квест: 48 часов» */
export function IconRing({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.4" stroke="currentColor" strokeWidth="3.1" opacity="0.22" />
      <path
        d="M12 3.6a8.4 8.4 0 0 1 8.4 8.4"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Компас - «Клуб навигаторов» */
export function IconCompass({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M15.6 8.4 13.9 13.9 8.4 15.6l1.7-5.5 5.5-1.7Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Медаль - вкладка с наградами */
export function IconMedal({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g fill="currentColor">
        <path d="M7.6 2.2a1 1 0 0 1 .9.55L11 7.7 8.9 9.9 6.6 5.3 5.1 7.6a1 1 0 0 1-1.7-1.1l2.6-3.9a1 1 0 0 1 .84-.45Zm8.8 0a1 1 0 0 1 .84.45l2.6 3.9a1 1 0 0 1-1.68 1.1L17.4 5.3 15.1 9.9 13 7.7l2.5-4.95a1 1 0 0 1 .9-.55Z" />
        <path
          fillRule="evenodd"
          d="M12 9.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm.3 2.9 .82 1.75 1.86.25a.35.35 0 0 1 .2.6l-1.37 1.3.35 1.9a.35.35 0 0 1-.52.36L12 17.76l-1.64.9a.35.35 0 0 1-.52-.36l.35-1.9-1.37-1.3a.35.35 0 0 1 .2-.6l1.86-.25.82-1.75a.35.35 0 0 1 .6 0Z"
          clipRule="evenodd"
        />
      </g>
    </svg>
  );
}

/** Настройки */
export function IconGear({ size = 24, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M13.9 2.2a1 1 0 0 1 .97.76l.4 1.62c.4.17.79.39 1.14.64l1.6-.48a1 1 0 0 1 1.15.46l1.5 2.6a1 1 0 0 1-.18 1.22l-1.2 1.13a7.4 7.4 0 0 1 0 1.3l1.2 1.13a1 1 0 0 1 .18 1.22l-1.5 2.6a1 1 0 0 1-1.15.46l-1.6-.48c-.35.25-.74.47-1.14.64l-.4 1.62a1 1 0 0 1-.97.76h-3a1 1 0 0 1-.97-.76l-.4-1.62a6.7 6.7 0 0 1-1.14-.64l-1.6.48a1 1 0 0 1-1.15-.46l-1.5-2.6a1 1 0 0 1 .18-1.22l1.2-1.13a7.4 7.4 0 0 1 0-1.3l-1.2-1.13a1 1 0 0 1-.18-1.22l1.5-2.6a1 1 0 0 1 1.15-.46l1.6.48c.35-.25.74-.47 1.14-.64l.4-1.62a1 1 0 0 1 .97-.76h3ZM12.4 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Стрелка «назад» */
export function IconBack({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14.5 5 8 12l6.5 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Карта со знаком - имитация банковского уведомления в квесте */
export function IconCardAlert({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.4" y="5.4" width="19.2" height="13.2" rx="2.6" stroke="currentColor" strokeWidth="1.7" />
      <path d="M2.4 9.4h19.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5.6 15h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18.2" cy="14.6" r="0.9" fill="currentColor" />
      <path d="M18.2 10.4v2.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** Шеврон «вперёд» - правый край пункта меню */
export function IconChevron({ size = 20, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="m9.5 5.5 6.5 6.5-6.5 6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── Значки игр: у каждой своя форма, чтобы плитки не сливались ── */
