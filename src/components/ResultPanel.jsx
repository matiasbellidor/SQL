import { useEffect, useState } from 'react';
import { Check, CircleAlert, Database, Play, TriangleAlert } from 'lucide-react';
import ResultTable from './ResultTable.jsx';
import SchemaExplorer from './SchemaExplorer.jsx';
import SqlEditor from './SqlEditor.jsx';
import ProgressBar from './ProgressBar.jsx';
import { getExpected } from '../hooks/useRunner.js';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');

function EngineStatus({ engine }) {
  if (engine.status === 'error') {
    return (
      <div role="alert" className="rounded-xl border border-danger/50 bg-danger/10 p-4">
        <p className="flex items-center gap-2 font-semibold text-fg">
          <TriangleAlert size={16} aria-hidden="true" className="text-danger" />
          No se pudo iniciar el motor SQL
        </p>
        <p className="mt-1 text-sm text-fg-soft">
          Hace falta descargar el motor (sql.js) una vez. Revisá tu conexión y volvé a intentar.
        </p>
        <p className="mt-2 break-words font-mono text-xs text-muted">{engine.error}</p>
        <button type="button" onClick={engine.retry} className="mt-3 min-h-[44px] rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:brightness-110">
          Reintentar
        </button>
      </div>
    );
  }
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-3">
      <p className="text-sm text-fg-soft">
        Preparando el motor SQL{engine.source === 'local' ? ' (copia local)' : ''}. Se descarga una sola vez.
      </p>
      {engine.slow && <ProgressBar value={engine.progress} label="Descarga del motor SQL" tone="accent" />}
      <div className="skeleton h-9 w-full" />
      <div className="skeleton h-9 w-5/6" />
      <div className="skeleton h-9 w-2/3" />
    </div>
  );
}

function ValidationBanner({ validation }) {
  if (validation.ok) {
    return (
      <div role="status" className="rounded-xl border border-ok/50 bg-ok/10 p-4">
        <p className="flex items-center gap-2 font-semibold text-ok">
          <Check size={18} aria-hidden="true" />
          Correcto: {validation.message}
        </p>
        {validation.notes.map((n, i) => (
          <p key={i} className="mt-1 text-sm text-fg-soft">
            {n}
          </p>
        ))}
      </div>
    );
  }
  return (
    <div role="status" className="rounded-xl border border-line-strong bg-surface-2/70 p-4">
      <p className="flex items-center gap-2 font-semibold text-fg">
        <CircleAlert size={18} aria-hidden="true" className="text-danger" />
        Todavía no coincide con lo esperado
      </p>
      <p className="mt-1 text-sm leading-6 text-fg-soft">{validation.message}</p>
    </div>
  );
}

function ErrorBlock({ error }) {
  return (
    <div role="alert" className="rounded-xl border border-danger/50 bg-danger/10 p-4">
      <p className="flex items-center gap-2 font-semibold text-fg">
        <TriangleAlert size={18} aria-hidden="true" className="text-danger" />
        {error.title}
      </p>
      <p className="mt-1 text-sm leading-6 text-fg-soft">{error.help}</p>
      {error.failingSql && (
        <p className="mt-3 text-xs text-muted">
          Sentencia con el error: <code className="break-words font-mono text-fg-soft">{error.failingSql.slice(0, 160)}</code>
        </p>
      )}
      <p className="mt-2 break-words font-mono text-xs text-muted">Mensaje de SQLite: {error.raw}</p>
    </div>
  );
}

const isWrite = (sql) => /^\s*(insert|update|delete|replace)\b/i.test(sql);

function Steps({ steps }) {
  return (
    <div className="flex flex-col gap-6">
      {steps.map((s, i) => (
        <section key={i} className="flex flex-col gap-2" aria-label={`Sentencia ${i + 1} de ${steps.length}`}>
          <p className="break-words font-mono text-xs text-muted">
            {steps.length > 1 && <span className="mr-2 font-semibold text-fg-soft">{i + 1}.</span>}
            {s.sql.replace(/\s+/g, ' ').slice(0, 140)}
            {s.sql.length > 140 ? '…' : ''}
          </p>
          {s.kind === 'rows' ? (
            s.totalRows === 0 ? (
              <p className="rounded-lg border border-line bg-surface-2/60 p-3 text-sm text-fg-soft">
                La consulta se ejecutó, pero no devolvió filas. Columnas: <span className="font-mono">{s.columns.join(', ')}</span>. Revisá el filtro.
              </p>
            ) : (
              <>
                <ResultTable columns={s.columns} rows={s.rows} totalRows={s.totalRows} truncated={s.truncated} caption={`Resultado ${i + 1}`} />
                <p className="text-xs text-muted">
                  {s.totalRows} {s.totalRows === 1 ? 'fila' : 'filas'} · {s.columns.length} {s.columns.length === 1 ? 'columna' : 'columnas'}
                </p>
              </>
            )
          ) : (
            <p className="flex items-center gap-2 rounded-lg border border-line bg-surface-2/60 p-3 text-sm text-fg-soft">
              <Check size={16} aria-hidden="true" className="text-ok" />
              Sentencia ejecutada{isWrite(s.sql) ? `: ${s.changes} ${s.changes === 1 ? 'fila afectada' : 'filas afectadas'}` : ''}.
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

function ResultView({ state, engine, mode }) {
  if (engine.status !== 'ready') return <EngineStatus engine={engine} />;
  if (state.phase === 'idle') {
    return (
      <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-line-strong p-6">
        <Database size={20} aria-hidden="true" className="text-muted" />
        <p className="font-semibold text-fg">Todavía no hay resultados</p>
        <p className="text-sm leading-6 text-fg-soft">
          {mode === 'lab'
            ? 'Tocá Probar en un bloque de código de la teoría, o escribí tu propia consulta arriba y ejecutala.'
            : `Escribí tu consulta y tocá Ejecutar (${isMac ? '⌘' : 'Ctrl'} + Enter). Acá vas a ver la tabla con las filas y las columnas, y si coincide con lo esperado.`}
        </p>
      </div>
    );
  }
  if (state.phase === 'running') {
    return (
      <div role="status" aria-busy="true" className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm text-fg-soft">
          <span className="spinner !border-fg/20 !border-t-accent" aria-hidden="true" />
          Ejecutando la consulta
        </p>
        <div className="skeleton h-9 w-full" />
        <div className="skeleton h-9 w-full" />
        <div className="skeleton h-9 w-3/4" />
      </div>
    );
  }
  return (
    <div className="rise flex flex-col gap-4">
      {state.validation && <ValidationBanner validation={state.validation} />}
      {state.error && <ErrorBlock error={state.error} />}
      <Steps steps={state.steps} />
      {state.ms !== null && !state.error && (
        <p className="text-xs text-muted">
          {state.steps.length} {state.steps.length === 1 ? 'sentencia' : 'sentencias'} · {state.ms} ms · cada ejecución parte de la base original
        </p>
      )}
    </div>
  );
}

function ExpectedView({ exercise, dbId, engine }) {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    if (engine.status !== 'ready') return undefined;
    let alive = true;
    setState({ status: 'loading' });
    getExpected(exercise, dbId)
      .then((res) => {
        const sets = (res.verify ? res.verify.steps : res.steps).filter((s) => s.kind === 'rows');
        if (alive) setState({ status: 'ready', set: sets[sets.length - 1], all: exercise.compare === 'all' ? sets : null, verify: !!res.verify });
      })
      .catch(() => alive && setState({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, [exercise, dbId, engine.status]);

  if (engine.status !== 'ready' || state.status === 'loading') {
    return (
      <div aria-busy="true" className="flex flex-col gap-3">
        <div className="skeleton h-9 w-full" />
        <div className="skeleton h-9 w-2/3" />
      </div>
    );
  }
  if (state.status === 'error' || !state.set) return <p className="text-sm text-fg-soft">No se pudo calcular el resultado esperado.</p>;
  const sets = state.all || [state.set];
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-6 text-fg-soft">
        {state.verify
          ? 'Esto es lo que se comprueba después de ejecutar tu script. '
          : 'Así debería verse el resultado. '}
        Si tu consulta devuelve estas filas y estas columnas, el ejercicio se marca como correcto
        {exercise.ordered ? ' (el orden de las filas también cuenta)' : ' (el orden de las filas no importa)'}.
      </p>
      {sets.map((s, i) => (
        <div key={i} className="flex flex-col gap-2">
          {sets.length > 1 && <p className="text-xs font-semibold text-fg-soft">SELECT {i + 1} de {sets.length}</p>}
          <ResultTable columns={s.columns} rows={s.rows.slice(0, 10)} totalRows={s.totalRows} caption="Resultado esperado" maxHeight={300} />
          <p className="text-xs text-muted">
            {s.totalRows} {s.totalRows === 1 ? 'fila' : 'filas'}
            {s.totalRows > 10 ? ' (se muestran las primeras 10)' : ''}
          </p>
        </div>
      ))}
    </div>
  );
}

/**
 * Right panel: query result, expected result (in exercises) and schema.
 * In the theory view it adds a lab: its own editor to try the code blocks.
 */
export default function ResultPanel({ mode, exercise, dbId, setup, runnerState, engine, lab, onPreview }) {
  const showExpected = mode === 'exercise' && exercise && exercise.type !== 'quiz';
  // A quiz has no query to run: only the schema remains as a reference.
  const views =
    mode === 'quiz'
      ? [['schema', 'Esquema']]
      : [['result', 'Resultado'], ...(showExpected ? [['expected', 'Esperado']] : []), ['schema', 'Esquema']];
  const [chosen, setView] = useState('result');
  const view = views.some(([k]) => k === chosen) ? chosen : views[0][0];

  useEffect(() => {
    if (runnerState.phase === 'running') setView('result');
  }, [runnerState.phase]);

  const running = runnerState.phase === 'running';

  return (
    <div className="flex flex-col gap-4">
      {lab && (
        <section aria-label="Laboratorio SQL" className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
          <div>
            <h2 className="text-base font-semibold text-fg">Laboratorio SQL</h2>
            <p className="text-xs text-muted">Base: {lab.dbLabel}. Probá los bloques de la teoría o escribí lo tuyo.</p>
          </div>
          <SqlEditor value={lab.sql} onChange={lab.onChange} onRun={lab.onRun} schema={lab.schema} minHeight={120} maxHeight={260} ariaLabel="Editor del laboratorio SQL" />
          <button
            type="button"
            onClick={lab.onRun}
            disabled={engine.status !== 'ready' || running}
            aria-busy={running}
            className="flex min-h-[44px] items-center justify-center gap-2 self-start rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:brightness-110 active:brightness-95 disabled:opacity-60"
          >
            {running ? <span className="spinner" aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {running ? 'Ejecutando' : 'Ejecutar'}
          </button>
        </section>
      )}

      <div
        role="group"
        aria-label="Qué ver en el panel"
        className="grid gap-1 rounded-xl border border-line bg-surface-2/60 p-1"
        style={{ gridTemplateColumns: `repeat(${views.length}, minmax(0, 1fr))` }}
      >
        {views.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            onClick={() => setView(key)}
            className={`min-h-[44px] rounded-lg px-2 text-sm ${
              view === key ? 'bg-surface font-semibold text-fg ring-1 ring-line-strong/60' : 'text-fg-soft hover:bg-surface/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="result-region" aria-live="polite" className="min-h-[160px]">
        {view === 'result' && <ResultView state={runnerState} engine={engine} mode={mode} />}
        {view === 'expected' && showExpected && <ExpectedView exercise={exercise} dbId={dbId} engine={engine} />}
        {view === 'schema' && <SchemaExplorer engine={engine} dbId={dbId} setup={setup} onPreview={(sql) => { setView('result'); onPreview(sql); }} />}
      </div>
    </div>
  );
}
