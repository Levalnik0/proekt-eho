import { EchoBrand, EchoMark } from './EchoLogo';
import { IconCompass, IconGear, IconMedal } from './icons';
import { TAB_LABEL, TABS, type Tab } from '../routes';

export function TabBar({ active, onSelect }: { active: Tab; onSelect: (t: Tab) => void }) {
  return (
    <nav className="tabbar" aria-label="Основная навигация">
      {/* Виден только на компьютере, где меню стоит слева (wide.css) */}
      <div className="tabbar__brand">
        <EchoBrand className="home2__brand" />
        <span className="home2__age">12+</span>
      </div>
      {TABS.map((tab) => {
        const isActive = tab === active;
        return (
          <button
            key={tab}
            data-tab={tab}
            className={`tabbar__item${isActive ? ' is-active' : ''}`}
            onClick={() => onSelect(tab)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={TAB_LABEL[tab]}
          >
            {tab === 'home' && (
              <EchoMark size={28} color={isActive ? undefined : 'currentColor'} />
            )}
            {tab === 'club' && <IconCompass size={24} />}
            {tab === 'profile' && <IconMedal size={24} />}
            {tab === 'settings' && <IconGear size={24} />}
            <span className="tabbar__label">{TAB_LABEL[tab]}</span>
          </button>
        );
      })}
    </nav>
  );
}
