import { useRef } from 'react';
import { Check } from 'lucide-react';
import { TAB_ICONS } from './Sidebar.jsx';
import { tabStats } from '../lib/progress.js';

/** Tabs of the current level. All have the same width; navigate with arrows, Home and End. */
export default function TabBar({ level, activeTabId, progress, onSelect }) {
  const refs = useRef([]);
  const tabs = level.tabs;

  const onKeyDown = (event, index) => {
    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    onSelect(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={`Secciones del nivel ${level.number}`}
      className="grid gap-1 rounded-xl border border-line bg-surface-2/60 p-1"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((tab, i) => {
        const Icon = TAB_ICONS[tab.icon];
        const selected = tab.id === activeTabId;
        const s = tabStats(tab, progress);
        return (
          <button
            key={tab.id}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={selected}
            aria-controls="tabpanel"
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-sm transition-colors sm:flex-row sm:gap-2 ${
              selected ? 'bg-surface font-semibold text-fg shadow-sm ring-1 ring-line-strong/60' : 'text-fg-soft hover:bg-surface/60'
            }`}
          >
            <span className="flex items-center gap-2">
              {Icon && <Icon size={16} aria-hidden="true" className={selected ? 'text-accent' : 'text-muted'} />}
              <span className="text-center leading-tight">{tab.title}</span>
            </span>
            {s.complete ? (
              <span className="flex items-center gap-1 text-xs text-ok">
                <Check size={14} aria-hidden="true" />
                <span className="sr-only">Completada</span>
              </span>
            ) : (
              <span className="text-xs tabular-nums text-muted">
                {s.done}/{s.total}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
