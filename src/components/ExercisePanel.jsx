import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleAlert, Eye, Lightbulb, Play, RotateCcw } from 'lucide-react';
import SqlEditor from './SqlEditor.jsx';
import CodeBlock from './CodeBlock.jsx';
import { useProgressStore } from '../store/useProgressStore.js';

const START = '-- Escribí tu consulta acá\n';
const DIFFICULTY = ['', 'Básica', 'Media', 'Avanzada'];
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');
const RUN_KEYS = isMac ? '⌘ Enter' : 'Ctrl Enter';

const hasStatement = (sql) => sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim().length > 0;

function Md({ children }) {
  return (
    <div className="theory text-[15px] leading-7">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}

/**
 * Bar to move between exercises: Previous, Next and a dropdown with all of them
 * (shows which ones are solved). Collapsed it takes a single line so the editor stays in view.
 */
function ExerciseNav({ exercises, currentId, completed, onSelect }) {
  const [open, setOpen] = useState(false);
  const index = exercises.findIndex((e) => e.id === currentId);
  const done = exercises.filter((e) => completed[e.id]).length;
  const step = (delta) => onSelect(exercises[index + delta].id);
  const stepClass =
    'grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line text-fg-soft hover:bg-surface-2 disabled:opacity-40 disabled:hover:bg-transparent';

  return (
    <nav aria-label="Ejercicios" className="rounded-xl border border-line bg-surface">
      <div className="flex items-center gap-2 p-2">
        <button type="button" onClick={() => step(-1)} disabled={index === 0} aria-label="Ejercicio anterior" className={stepClass}>
          <ArrowLeft size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="exercise-list"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-[44px] flex-1 items-center justify-between gap-3 rounded-lg px-3 text-left text-sm hover:bg-surface-2/70"
        >
          <span>
            <span className="font-semibold text-fg">
              Ejercicio {index + 1} de {exercises.length}
            </span>
            <span className="ml-2 whitespace-nowrap text-muted">
              {done} {done === 1 ? 'resuelto' : 'resueltos'}
            </span>
          </span>
          <span className="flex items-center gap-2 text-fg-soft">
            <span className="hidden sm:inline">{open ? 'Ocultar lista' : 'Ver todos'}</span>
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>
        <button type="button" onClick={() => step(1)} disabled={index === exercises.length - 1} aria-label="Ejercicio siguiente" className={stepClass}>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <ol id="exercise-list" className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2 border-t border-line p-3">
          {exercises.map((e, i) => {
            const isDone = !!completed[e.id];
            const current = e.id === currentId;
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(e.id);
                    setOpen(false);
                  }}
                  aria-current={current ? 'true' : undefined}
                  aria-label={`Ejercicio ${i + 1}: ${e.title}${isDone ? ', resuelto' : ''}`}
                  className={`flex h-11 w-full items-center justify-center rounded-lg border text-sm font-semibold tabular-nums ${
                    current
                      ? 'border-accent bg-accent/15 text-fg'
                      : isDone
                        ? 'border-ok/40 bg-ok/10 text-ok hover:bg-ok/20'
                        : 'border-line text-fg-soft hover:bg-surface-2'
                  }`}
                >
                  {isDone && !current ? <Check size={16} aria-hidden="true" /> : i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </nav>
  );
}

function ExerciseHeader({ exercise, solved }) {
  return (
    <header>
      {exercise.area && <p className="text-sm text-muted">Área: {exercise.area}</p>}
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-fg">{exercise.title}</h2>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span>Tema: {exercise.topic}</span>
        <span>Dificultad: {DIFFICULTY[exercise.difficulty] || 'Básica'}</span>
        {solved && (
          <span className="flex items-center gap-1 font-semibold text-ok">
            <Check size={14} aria-hidden="true" />
            Resuelto
          </span>
        )}
      </p>
    </header>
  );
}

function Scenario({ exercise }) {
  if (!exercise.scenario) return null;
  return (
    <div className="rounded-xl border border-line bg-surface-2/60 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Contexto de negocio</p>
      <p className="mt-1 text-[15px] leading-7 text-fg-soft">{exercise.scenario}</p>
    </div>
  );
}

function QuizExercise({ exercise, exercises, onSelect, onNext, hasNext }) {
  const completed = useProgressStore((s) => s.completed);
  const recordAttempt = useProgressStore((s) => s.recordAttempt);
  const complete = useProgressStore((s) => s.complete);
  const solved = !!completed[exercise.id];
  const [choice, setChoice] = useState(solved ? exercise.answer : null);
  const [checked, setChecked] = useState(solved);
  const correct = choice === exercise.answer;

  const check = () => {
    if (choice === null) return;
    recordAttempt(exercise.id);
    setChecked(true);
    if (choice === exercise.answer) complete(exercise.id);
  };

  return (
    <div className="flex flex-col gap-6">
      <ExerciseNav exercises={exercises} currentId={exercise.id} completed={completed} onSelect={onSelect} />
      <ExerciseHeader exercise={exercise} solved={solved} />
      <Scenario exercise={exercise} />

      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-3 w-full">
          <Md>{exercise.statement}</Md>
        </legend>
        <div className="flex flex-col gap-2">
          {exercise.options.map((option, i) => {
            const picked = choice === i;
            const showOk = checked && correct && picked;
            const showBad = checked && !correct && picked;
            return (
              <label
                key={i}
                className={`flex min-h-[52px] items-start gap-3 rounded-xl border p-3 text-[15px] ${
                  showOk ? 'border-ok bg-ok/10' : showBad ? 'border-danger bg-danger/10' : picked ? 'border-accent bg-accent/10' : 'border-line hover:bg-surface-2'
                }`}
              >
                <input
                  type="radio"
                  name={`quiz-${exercise.id}`}
                  checked={picked}
                  disabled={solved}
                  onChange={() => {
                    setChoice(i);
                    setChecked(false);
                  }}
                  className="mt-1 h-4 w-4 accent-[rgb(var(--accent))]"
                />
                <span className="flex-1 text-fg">
                  <ReactMarkdown components={{ p: ({ children }) => <>{children}</> }}>{option}</ReactMarkdown>
                </span>
                {showOk && <Check size={18} aria-hidden="true" className="mt-0.5 text-ok" />}
              </label>
            );
          })}
        </div>
      </fieldset>

      {!solved && (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={check}
            disabled={choice === null}
            className="min-h-[44px] rounded-lg bg-accent px-6 text-sm font-semibold text-on-accent hover:brightness-110 active:brightness-95 disabled:opacity-50"
          >
            Comprobar respuesta
          </button>
          {checked && !correct && (
            <p role="alert" className="flex items-center gap-2 text-sm text-danger">
              <CircleAlert size={16} aria-hidden="true" />
              Todavía no. Releé el enunciado y probá con otra opción.
            </p>
          )}
        </div>
      )}

      {solved && (
        <div role="status" className="rounded-xl border border-ok/40 bg-ok/10 p-4">
          <p className="flex items-center gap-2 font-semibold text-ok">
            <Check size={16} aria-hidden="true" />
            Correcto
          </p>
          <div className="mt-2">
            <Md>{exercise.explanation}</Md>
          </div>
        </div>
      )}

      {solved && hasNext && (
        <button
          type="button"
          onClick={onNext}
          className="flex min-h-[44px] items-center justify-center gap-2 self-start rounded-lg bg-accent px-6 text-sm font-semibold text-on-accent hover:brightness-110"
        >
          Siguiente ejercicio
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function QueryExercise({ exercise, exercises, dbId, schema, engine, runner, onSelect, onNext, hasNext }) {
  const completed = useProgressStore((s) => s.completed);
  const draft = useProgressStore((s) => s.drafts[exercise.id]);
  const hintsCount = useProgressStore((s) => s.hints[exercise.id] || 0);
  const setDraft = useProgressStore((s) => s.setDraft);
  const revealHint = useProgressStore((s) => s.revealHint);
  const viewSolution = useProgressStore((s) => s.viewSolution);
  const recordAttempt = useProgressStore((s) => s.recordAttempt);
  const complete = useProgressStore((s) => s.complete);

  const solved = !!completed[exercise.id];
  const [sql, setSql] = useState(draft ?? START);
  const [showSolution, setShowSolution] = useState(false);
  const [emptyWarning, setEmptyWarning] = useState(false);
  const running = runner.state.phase === 'running' && runner.state.source === exercise.id;
  const engineReady = engine.status === 'ready';
  const justPassed = runner.state.source === exercise.id && runner.state.validation?.ok;
  const hints = exercise.hints || [];

  // Save the draft with a small delay so it is not written on every keystroke.
  useEffect(() => {
    if (sql === (draft ?? START)) return undefined;
    const timer = setTimeout(() => setDraft(exercise.id, sql), 400);
    return () => clearTimeout(timer);
  }, [sql, draft, exercise.id, setDraft]);

  const run = async () => {
    if (!engineReady || running) return;
    if (!hasStatement(sql)) {
      setEmptyWarning(true);
      return;
    }
    setEmptyWarning(false);
    recordAttempt(exercise.id);
    const res = await runner.execute({ dbId, setup: exercise.setup, sql, exercise, source: exercise.id });
    if (res && res.validation && res.validation.ok) complete(exercise.id);
  };

  const showHint = () => revealHint(exercise.id, Math.min(hints.length, hintsCount + 1));
  const openSolution = () => {
    viewSolution(exercise.id);
    setShowSolution(true);
  };

  const explanationVisible = solved || showSolution;

  return (
    <div className="flex flex-col gap-6">
      <ExerciseNav exercises={exercises} currentId={exercise.id} completed={completed} onSelect={onSelect} />
      <ExerciseHeader exercise={exercise} solved={solved} />
      <Scenario exercise={exercise} />
      <Md>{exercise.statement}</Md>

      <div className="flex flex-col gap-3">
        <SqlEditor eager value={sql} onChange={(v) => { setSql(v); setEmptyWarning(false); }} onRun={run} schema={schema} />
        {emptyWarning && (
          <p role="alert" className="flex items-center gap-2 text-sm text-danger">
            <CircleAlert size={16} aria-hidden="true" />
            Escribí una consulta antes de ejecutar.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={run}
            disabled={!engineReady || running}
            aria-busy={running}
            className="flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:brightness-110 active:brightness-95 disabled:opacity-60"
          >
            {running ? <span className="spinner" aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {running ? 'Ejecutando' : engineReady ? 'Ejecutar' : 'Preparando el motor SQL'}
            {engineReady && !running && <kbd className="ml-1 hidden rounded-md border border-on-accent/50 px-1.5 py-0.5 text-[11px] font-medium sm:inline">{RUN_KEYS}</kbd>}
          </button>
          {hints.length > 0 && (
            <button
              type="button"
              onClick={showHint}
              disabled={hintsCount >= hints.length}
              className="flex min-h-[44px] items-center gap-2 rounded-lg border border-brand/50 px-4 text-sm font-semibold text-brand hover:bg-brand-fill/10 disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <Lightbulb size={16} aria-hidden="true" />
              {hintsCount >= hints.length ? 'Sin más pistas' : `Pista (${hintsCount}/${hints.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={openSolution}
            disabled={showSolution}
            className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-4 text-sm text-fg-soft hover:bg-surface-2 disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <Eye size={16} aria-hidden="true" />
            Ver solución
          </button>
          <button
            type="button"
            onClick={() => {
              setSql(START);
              setEmptyWarning(false);
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm text-muted hover:bg-surface-2 hover:text-fg"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Restablecer
          </button>
        </div>
        <p className="text-xs text-muted">Las pistas y la solución no bloquean el ejercicio, pero no cuentan para el logro «Sin ayuda».</p>
      </div>

      {hintsCount > 0 && (
        <section aria-label="Pistas" className="flex flex-col gap-3 rounded-xl border border-brand-fill/40 bg-brand-fill/10 p-4">
          {hints.slice(0, hintsCount).map((h, i) => (
            <div key={i}>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Pista {i + 1} de {hints.length}
              </p>
              <Md>{h}</Md>
            </div>
          ))}
        </section>
      )}

      {showSolution && (
        <section aria-label="Solución" className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-fg">Solución</h3>
          <CodeBlock lang="sql" code={exercise.solution} />
          <button
            type="button"
            onClick={() => {
              setSql(exercise.solution);
              setEmptyWarning(false);
            }}
            className="min-h-[44px] self-start rounded-lg border border-line px-4 text-sm text-fg-soft hover:bg-surface-2"
          >
            Usar la solución en el editor
          </button>
        </section>
      )}

      {explanationVisible && (
        <section aria-label="Explicación" className="rounded-xl border border-line bg-surface-2/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Por qué funciona</p>
          <div className="mt-1">
            <Md>{exercise.explanation}</Md>
          </div>
        </section>
      )}

      {(solved || justPassed) && hasNext && (
        <button
          type="button"
          onClick={onNext}
          className="flex min-h-[44px] items-center justify-center gap-2 self-start rounded-lg bg-accent px-6 text-sm font-semibold text-on-accent hover:brightness-110"
        >
          Siguiente ejercicio
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
      {(solved || justPassed) && !hasNext && (
        <p role="status" className="text-sm font-semibold text-ok">
          Llegaste al último ejercicio de esta pestaña.
        </p>
      )}
    </div>
  );
}

/** Statement, editor and help for an exercise. The result is shown in the right panel. */
export default function ExercisePanel({ tab, exerciseId, dbId, schema, engine, runner, onSelect }) {
  const exercises = tab.exercises;
  const index = Math.max(0, exercises.findIndex((e) => e.id === exerciseId));
  const exercise = exercises[index];
  const hasNext = index < exercises.length - 1;
  const common = {
    exercise,
    exercises,
    onSelect,
    onNext: () => onSelect(exercises[index + 1].id),
    hasNext,
  };

  return (
    <div className="flex flex-col gap-6">
      {tab.intro && <p className="max-w-[70ch] text-[15px] leading-7 text-fg-soft">{tab.intro}</p>}
      {exercise.type === 'quiz' ? (
        <QuizExercise key={exercise.id} {...common} />
      ) : (
        <QueryExercise key={exercise.id} {...common} dbId={dbId} schema={schema} engine={engine} runner={runner} />
      )}
    </div>
  );
}
