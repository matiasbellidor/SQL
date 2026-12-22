import { useEffect, useState } from 'react';
import { ChevronDown, KeyRound, Link2, Table2 } from 'lucide-react';

/**
 * Schema explorer: tables, columns, primary and foreign keys, and row counts.
 * "Ver datos" shows the first rows of the table in the results panel.
 */
export default function SchemaExplorer({ engine, dbId, setup, onPreview }) {
  const [state, setState] = useState({ status: 'loading', tables: [] });
  const [open, setOpen] = useState({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (engine.status !== 'ready') return undefined;
    let alive = true;
    setState({ status: 'loading', tables: [] });
    engine
      .schema(dbId, setup)
      .then((tables) => {
        if (!alive) return;
        setState({ status: 'ready', tables });
        setOpen(Object.fromEntries(tables.map((t) => [t.name, tables.length <= 5])));
      })
      .catch(() => alive && setState({ status: 'error', tables: [] }));
    return () => {
      alive = false;
    };
    // `engine` changes on every render; only its status, the database and the setup matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine.status, dbId, setup, attempt]);

  if (engine.status === 'loading' || (engine.status === 'ready' && state.status === 'loading')) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Cargando el esquema">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-14 w-full" />
        ))}
      </div>
    );
  }
  if (engine.status === 'error' || state.status === 'error') {
    return (
      <div role="alert" className="rounded-xl border border-danger/50 bg-danger/10 p-4 text-sm">
        <p className="font-semibold text-fg">No se pudo leer el esquema.</p>
        <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 min-h-[44px] rounded-lg bg-accent px-4 font-semibold text-on-accent hover:brightness-110">
          Reintentar
        </button>
      </div>
    );
  }

  const allOpen = state.tables.every((t) => open[t.name]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-fg-soft">{state.tables.length} tablas en esta base</p>
        <button
          type="button"
          onClick={() => setOpen(Object.fromEntries(state.tables.map((t) => [t.name, !allOpen])))}
          className="min-h-[40px] rounded-lg px-3 text-sm text-fg-soft hover:bg-surface-2"
        >
          {allOpen ? 'Contraer todo' : 'Expandir todo'}
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {state.tables.map((t) => {
          const expanded = !!open[t.name];
          return (
            <li key={t.name} className="rounded-xl border border-line bg-surface">
              <div className="flex items-center gap-1 pr-2">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen((o) => ({ ...o, [t.name]: !expanded }))}
                  className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 rounded-xl px-4 text-left"
                >
                  <Table2 size={16} aria-hidden="true" className="shrink-0 text-accent" />
                  <span className="min-w-0 flex-1 break-words">
                    <span className="font-mono text-sm font-semibold text-fg">{t.name}</span>
                    <span className="ml-2 text-xs text-muted">
                      {t.type === 'view' ? 'vista' : `${t.rowCount} filas`}
                    </span>
                  </span>
                  <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onPreview(`SELECT * FROM "${t.name}" LIMIT 20;`)}
                  className="min-h-[40px] shrink-0 rounded-lg px-3 text-sm font-semibold text-accent hover:bg-accent/10"
                >
                  Ver datos
                </button>
              </div>
              {expanded && (
                <ul className="border-t border-line px-4 py-2">
                  {t.columns.map((c) => {
                    const fk = t.fks.find((f) => f.from === c.name);
                    return (
                      <li key={c.name} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 py-1.5 text-sm">
                        <span className="w-4 shrink-0">
                          {c.pk && (
                            <>
                              <KeyRound size={14} aria-hidden="true" className="text-brand" />
                              <span className="sr-only">Clave primaria</span>
                            </>
                          )}
                          {!c.pk && fk && (
                            <>
                              <Link2 size={14} aria-hidden="true" className="text-accent" />
                              <span className="sr-only">Clave foránea</span>
                            </>
                          )}
                        </span>
                        <span className="font-mono text-[13px] text-fg">{c.name}</span>
                        <span className="font-mono text-xs text-muted">{c.type || 'sin tipo'}</span>
                        {fk && (
                          <span className="ml-auto min-w-0 break-all text-xs text-muted">
                            → {fk.table}.{fk.to}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted">
        <KeyRound size={12} aria-hidden="true" className="mr-1 inline text-brand" />
        clave primaria · <Link2 size={12} aria-hidden="true" className="mx-1 inline text-accent" />
        clave foránea. Los países y las ciudades están en inglés.
      </p>
    </div>
  );
}
