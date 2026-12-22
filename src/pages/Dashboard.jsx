import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { Menu, Moon, Sun, Trophy } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Sidebar from '../components/Sidebar.jsx';
import TabBar from '../components/TabBar.jsx';
import TheoryViewer from '../components/TheoryViewer.jsx';
import ExercisePanel from '../components/ExercisePanel.jsx';
import ResultPanel from '../components/ResultPanel.jsx';
import Footer from '../components/Footer.jsx';
import Dialog from '../components/Dialog.jsx';
import BadgesDialog from '../components/BadgesDialog.jsx';
import HelpDialog from '../components/HelpDialog.jsx';
import { LEVELS, getLevel, getTab, resolveDb } from '../data/levels/index.js';
import { DATABASES } from '../data/databases/manifest.js';
import { BADGES } from '../data/badges.js';
import { evaluateBadges } from '../lib/badges.js';
import { overallStats, tabItems } from '../lib/progress.js';
import { useProgressStore } from '../store/useProgressStore.js';
import { useSqlEngine } from '../hooks/useSqlEngine.js';
import { useRunner } from '../hooks/useRunner.js';
import { useTheme } from '../hooks/useTheme.js';

const LAB_DEFAULT = { northwind: 'SELECT * FROM Customers LIMIT 5;', sales: 'SELECT * FROM Orders LIMIT 5;', analytics: 'SELECT * FROM users LIMIT 5;' };

export default function Dashboard() {
  const engine = useSqlEngine();
  const runner = useRunner();
  const { execute: runnerExecute, reset: runnerReset } = runner; // stable across renders
  const [theme, setTheme] = useTheme();

  // Saved course state
  const progress = useProgressStore();
  const { nav, lastItem, setNav, setLastItem, toggleRead, reset } = progress;

  const level = getLevel(nav.levelId);
  const tab = getTab(level, nav.tabId);
  const items = tabItems(tab);
  const storedItem = lastItem[`${level.id}:${tab.id}`];
  const defaultItem = tab.type === 'theory' ? items[0] : items.find((e) => !progress.completed[e.id]) || items[0];
  const item = items.find((i) => i.id === storedItem) || defaultItem;
  // When a tab is opened for the first time, the current item is pinned: otherwise, when an exercise is solved
  // the "first unsolved" would change and the screen would jump to the next one on its own.
  useEffect(() => {
    if (!storedItem) setLastItem(level.id, tab.id, defaultItem.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storedItem, level.id, tab.id]);
  const exercise = tab.type === 'theory' ? null : item;
  const dbId = exercise ? resolveDb(level, tab, exercise) : level.db;
  const setup = exercise ? exercise.setup : undefined;

  const [menuOpen, setMenuOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [labSql, setLabSql] = useState(() => LAB_DEFAULT[level.db]);
  const [schema, setSchema] = useState(null);
  const scroller = useRef(null);

  // Badges and progress derived from the saved state
  const statuses = useMemo(() => evaluateBadges(progress), [progress.completed, progress.read]); // eslint-disable-line react-hooks/exhaustive-deps
  const overall = useMemo(() => overallStats(progress), [progress.completed, progress.read]); // eslint-disable-line react-hooks/exhaustive-deps
  const unlockedCount = statuses.filter((s) => s.unlocked).length;

  // Tables and columns for the editor autocomplete
  useEffect(() => {
    if (engine.status !== 'ready') return undefined;
    let alive = true;
    engine
      .schema(dbId, setup)
      .then((tables) => alive && setSchema(Object.fromEntries(tables.map((t) => [t.name, t.columns.map((c) => c.name)]))))
      .catch(() => {});
    return () => {
      alive = false;
    };
    // engine changes identity on every render: we depend on its status, not on the object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.status, dbId, setup]);

  useEffect(() => {
    document.title = `${tab.title} · Nivel ${level.number}: ${level.title} · Aprendé SQL`;
  }, [tab.title, level.number, level.title]);

  const scrollTop = () => {
    scroller.current?.scrollTo?.({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  const go = useCallback(
    (levelId, tabId) => {
      setNav(levelId, tabId);
      runnerReset();
      setMenuOpen(false);
      const next = getLevel(levelId);
      setLabSql(LAB_DEFAULT[next.db]);
      scrollTop();
    },
    [setNav, runnerReset],
  );

  const selectItem = useCallback(
    (id) => {
      setLastItem(level.id, tab.id, id);
      runnerReset();
      scrollTop();
    },
    [level.id, tab.id, setLastItem, runnerReset],
  );

  const revealResults = () => {
    if (window.matchMedia('(min-width: 1280px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('result-region')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  // Theory lab: "Probar" copies the block into the panel editor and runs it.
  const runLab = useCallback(
    (sql) => {
      if (engine.status !== 'ready') return;
      runnerExecute({ dbId: level.db, sql, source: 'lab' });
    },
    [engine.status, runnerExecute, level.db],
  );
  const tryFromTheory = useCallback(
    (code) => {
      setLabSql(code);
      runLab(code);
      revealResults();
    },
    [runLab],
  );

  const preview = (sql) => {
    if (engine.status !== 'ready') return;
    runnerExecute({ dbId, setup, sql, source: 'preview' });
    revealResults();
  };

  const sidebar = (
    <Sidebar
      levels={LEVELS}
      nav={nav}
      progress={progress}
      overall={overall}
      onNavigate={go}
      onOpenBadges={() => {
        setMenuOpen(false);
        setBadgesOpen(true);
      }}
      onOpenHelp={() => {
        setMenuOpen(false);
        setHelpOpen(true);
      }}
      badgeCount={unlockedCount}
      badgeTotal={BADGES.length}
    />
  );

  const panelMode = tab.type === 'theory' ? 'lab' : exercise.type === 'quiz' ? 'quiz' : 'exercise';

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
      <a
        href="#main"
        className="sr-only-focusable fixed left-4 top-4 z-[70] rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent"
      >
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-30 flex shrink-0 items-center gap-2 border-b border-line bg-bg/80 px-4 py-2 backdrop-blur sm:gap-3 sm:px-6 lg:static">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-fg hover:bg-surface-2 lg:hidden"
        >
          <Menu size={18} aria-hidden="true" />
          Menú
        </button>
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <p className="mr-2 hidden text-sm text-fg-soft md:block">
            <span className="font-semibold text-fg tabular-nums">{overall.percent} %</span> del curso
          </p>
          <button
            type="button"
            onClick={() => setBadgesOpen(true)}
            className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-3 text-sm text-fg-soft hover:bg-surface-2"
          >
            <Trophy size={16} aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Logros</span>
            <span className="hidden text-xs tabular-nums text-muted min-[420px]:inline">
              {unlockedCount}/{BADGES.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-3 text-sm text-fg-soft hover:bg-surface-2"
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
          </button>
        </div>
      </header>

      <div className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[272px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[272px_minmax(0,1fr)_minmax(400px,460px)]">
        <aside className="hidden overflow-y-auto border-r border-line p-4 lg:block">{sidebar}</aside>

        <div ref={scroller} className="lg:min-h-0 lg:overflow-y-auto xl:contents">
          <main id="main" tabIndex={-1} className="px-4 py-6 outline-none sm:px-6 xl:min-h-0 xl:overflow-y-auto">
            <div className="mx-auto flex max-w-3xl flex-col gap-6">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-fg">
                  Nivel {level.number}: {level.title}
                </h1>
                <p className="mt-1 max-w-[70ch] text-sm leading-6 text-fg-soft">{level.summary}</p>
                <p className="mt-1 text-xs text-muted">Base de práctica: {DATABASES[level.db].label}</p>
              </div>

              <TabBar level={level} activeTabId={tab.id} progress={progress} onSelect={(id) => go(level.id, id)} />

              <m.div
                key={`${level.id}-${tab.id}`}
                id="tabpanel"
                role="tabpanel"
                aria-labelledby={`tab-${tab.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                {tab.type === 'theory' ? (
                  <TheoryViewer tab={tab} sectionId={item.id} read={progress.read} onSelect={selectItem} onToggleRead={toggleRead} onTry={tryFromTheory} />
                ) : (
                  <ExercisePanel tab={tab} exerciseId={item.id} dbId={dbId} schema={schema} engine={engine} runner={runner} onSelect={selectItem} />
                )}
              </m.div>
            </div>
          </main>

          <section
            aria-label="Resultados y esquema"
            className="border-t border-line bg-surface/40 px-4 py-6 sm:px-6 xl:min-h-0 xl:overflow-y-auto xl:border-l xl:border-t-0"
          >
            <div className="mx-auto max-w-3xl xl:max-w-none">
              <ResultPanel
                mode={panelMode}
                exercise={exercise}
                dbId={dbId}
                setup={setup}
                runnerState={runner.state}
                engine={engine}
                onPreview={preview}
                lab={
                  tab.type === 'theory'
                    ? { sql: labSql, onChange: setLabSql, onRun: () => runLab(labSql), schema, dbLabel: DATABASES[level.db].label }
                    : null
                }
              />
            </div>
          </section>
        </div>
      </div>

      <Footer onResetProgress={() => setResetOpen(true)} />

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Contenido del curso" side>
        {sidebar}
      </Dialog>
      <BadgesDialog open={badgesOpen} onClose={() => setBadgesOpen(false)} statuses={statuses} unlockedAt={progress.badges} />
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Borrar mi progreso"
        description="Se eliminan de este navegador los ejercicios resueltos, la teoría leída, tus borradores y los logros. No se puede deshacer."
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="min-h-[44px] rounded-lg border border-line px-5 text-sm font-semibold text-fg-soft hover:bg-surface-2"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              reset();
              runnerReset();
              setResetOpen(false);
            }}
            className="min-h-[44px] rounded-lg bg-danger px-5 text-sm font-semibold text-bg hover:brightness-110"
          >
            Borrar todo
          </button>
        </div>
      </Dialog>
    </div>
  );
}
