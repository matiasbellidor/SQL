import { useEffect, useId, useState } from 'react';
import { BookOpen, Terminal, Briefcase, ChartColumn, Check, ChevronDown, Trophy, CircleHelp, Database } from 'lucide-react';
import ProgressBar from './ProgressBar.jsx';
import { levelStats, tabStats } from '../lib/progress.js';

export const TAB_ICONS = { BookOpen, Terminal, Briefcase, ChartColumn };

/**
 * Course navigation: three levels, each with its own tabs.
 * The active level expands by itself; the others open with a tap.
 */
export default function Sidebar({ levels, nav, progress, overall, onNavigate, onOpenBadges, onOpenHelp, badgeCount, badgeTotal }) {
  const [open, setOpen] = useState(nav.levelId);
  const uid = useId(); // the menu is rendered twice (sidebar and drawer): ids must not repeat
  useEffect(() => setOpen(nav.levelId), [nav.levelId]);

  return (
    <nav aria-label="Contenido del curso" className="flex h-full flex-col gap-6">
      <div className="rounded-xl border border-line bg-surface-2/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tu progreso</p>
        <div className="mt-2">
          <ProgressBar value={overall.percent} label="Progreso general del curso" />
        </div>
        <p className="mt-2 text-xs text-muted">
          {overall.done} de {overall.total} elementos completados
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {levels.map((level) => {
          const stats = levelStats(level, progress);
          const expanded = open === level.id;
          const isActiveLevel = nav.levelId === level.id;
          return (
            <li key={level.id} className="rounded-xl border border-line bg-surface">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${uid}-${level.id}`}
                onClick={() => setOpen(expanded ? null : level.id)}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl p-4 text-left hover:bg-surface-2/70"
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${
                    stats.complete ? 'bg-ok/15 text-ok' : isActiveLevel ? 'bg-brand-fill/20 text-brand' : 'bg-surface-2 text-fg-soft'
                  }`}
                >
                  {stats.complete ? <Check size={16} aria-hidden="true" /> : level.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted">Nivel {level.number}</span>
                  <span className="block text-sm font-semibold leading-tight text-fg">{level.title}</span>
                </span>
                <span className="text-xs tabular-nums text-muted">
                  {stats.done}/{stats.total}
                </span>
                <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </button>

              {expanded && (
                <ul id={`${uid}-${level.id}`} className="flex flex-col gap-1 px-2 pb-2">
                  {level.tabs.map((tab) => {
                    const Icon = TAB_ICONS[tab.icon] || BookOpen;
                    const s = tabStats(tab, progress);
                    const current = nav.levelId === level.id && nav.tabId === tab.id;
                    return (
                      <li key={tab.id}>
                        <button
                          type="button"
                          aria-current={current ? 'page' : undefined}
                          onClick={() => onNavigate(level.id, tab.id)}
                          className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm ${
                            current ? 'bg-accent/15 font-semibold text-fg' : 'text-fg-soft hover:bg-surface-2'
                          }`}
                        >
                          <Icon size={16} aria-hidden="true" className={current ? 'text-accent' : 'text-muted'} />
                          <span className="flex-1">{tab.title}</span>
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
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-auto flex flex-col gap-1">
        <button
          type="button"
          onClick={onOpenBadges}
          className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-left text-sm text-fg-soft hover:bg-surface-2"
        >
          <Trophy size={16} aria-hidden="true" className="text-muted" />
          <span className="flex-1">Logros</span>
          <span className="text-xs tabular-nums text-muted">
            {badgeCount}/{badgeTotal}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenHelp}
          className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-left text-sm text-fg-soft hover:bg-surface-2"
        >
          <CircleHelp size={16} aria-hidden="true" className="text-muted" />
          <span className="flex-1">Ayuda y preguntas frecuentes</span>
        </button>
        <p className="mt-2 flex items-center gap-2 px-3 text-xs text-muted">
          <Database size={14} aria-hidden="true" />
          SQLite en tu navegador
        </p>
      </div>
    </nav>
  );
}
