import { CalendarDays, Home, LineChart, PlayCircle, User } from 'lucide-react';
import type { TabKey } from '../App';

const tabs: { key: TabKey; label: string; Icon: typeof Home }[] = [
  { key: 'home', label: 'Accueil', Icon: Home },
  { key: 'program', label: 'Programme', Icon: CalendarDays },
  { key: 'train', label: 'Entraîner', Icon: PlayCircle },
  { key: 'progress', label: 'Progression', Icon: LineChart },
  { key: 'profile', label: 'Profil', Icon: User },
];

interface Props {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export function TabBar({ active, onChange }: Props) {
  return (
    <nav
      className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto flex max-w-md items-stretch justify-between px-1">
        {tabs.map(({ key, label, Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className="flex flex-1 flex-col items-center gap-1 py-2.5"
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.4 : 1.8}
                color={isActive ? 'var(--accent)' : 'var(--text-dim)'}
              />
              <span
                className="text-[11px] font-medium"
                style={{ color: isActive ? 'var(--accent)' : 'var(--text-dim)' }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
