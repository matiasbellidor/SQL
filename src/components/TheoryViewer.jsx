import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ExternalLink, ListTree } from 'lucide-react';
import CodeBlock from './CodeBlock.jsx';
import { courseLink } from '../data/levels/index.js';

// The .md files load on demand: each section is a separate chunk.
const loaders = import.meta.glob('../data/theory/**/*.md', { query: '?raw', import: 'default' });
const cache = new Map();

function loadSection(file) {
  const key = `../data/theory/${file}`;
  if (!cache.has(key)) {
    const loader = loaders[key];
    if (!loader) return Promise.reject(new Error(`No existe ${file}`));
    cache.set(
      key,
      loader().catch((e) => {
        cache.delete(key);
        throw e;
      }),
    );
  }
  return cache.get(key);
}

function useSectionText(file) {
  const [state, setState] = useState({ status: 'loading', text: '' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', text: '' });
    loadSection(file)
      .then((text) => alive && setState({ status: 'ready', text }))
      .catch(() => alive && setState({ status: 'error', text: '' }));
    return () => {
      alive = false;
    };
  }, [file, attempt]);
  return [state, () => setAttempt((n) => n + 1)];
}

function TheorySkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Cargando la sección">
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-11/12" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton mt-4 h-28 w-full" />
      <div className="skeleton h-4 w-3/4" />
    </div>
  );
}

export default function TheoryViewer({ tab, sectionId, read, onSelect, onToggleRead, onTry }) {
  const sections = tab.sections;
  const index = Math.max(0, sections.findIndex((s) => s.id === sectionId));
  const section = sections[index];
  const [state, retry] = useSectionText(section.file);
  const [tocOpen, setTocOpen] = useState(false);
  const headingRef = useRef(null);
  const first = useRef(true);
  const readCount = sections.filter((s) => read[s.id]).length;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.scrollIntoView({ block: 'start' });
  }, [section.id]);

  const components = useMemo(
    () => ({
      pre: ({ children }) => <>{children}</>,
      code: ({ className, children }) => {
        const m = /language-(\S+)/.exec(className || '');
        if (!m) return <code>{children}</code>;
        return <CodeBlock lang={m[1]} code={String(children).replace(/\n$/, '')} onTry={onTry} />;
      },
      // tabIndex 0: the table can scroll sideways and must be reachable with the keyboard
      table: ({ children }) => (
        <div className="table-wrap" tabIndex={0} role="group" aria-label="Tabla">
          <table>{children}</table>
        </div>
      ),
      a: ({ href, children }) => (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ),
    }),
    [onTry],
  );

  const done = !!read[section.id];

  return (
    <article aria-labelledby="section-title" className="flex flex-col gap-6">
      <div className="rounded-xl border border-line bg-surface">
        <button
          type="button"
          aria-expanded={tocOpen}
          aria-controls="toc"
          onClick={() => setTocOpen((v) => !v)}
          className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 text-left text-sm hover:bg-surface-2/70"
        >
          <ListTree size={16} aria-hidden="true" className="text-muted" />
          <span className="flex-1">
            <span className="font-semibold text-fg">Sección {index + 1} de {sections.length}</span>
            <span className="ml-2 text-muted">
              {readCount} de {sections.length} leídas
            </span>
          </span>
          <span className="text-fg-soft">{tocOpen ? 'Ocultar contenido' : 'Ver contenido'}</span>
          <ChevronDown size={16} aria-hidden="true" className={`text-muted transition-transform ${tocOpen ? 'rotate-180' : ''}`} />
        </button>
        {tocOpen && (
          <ol id="toc" className="grid gap-1 border-t border-line p-2 sm:grid-cols-2">
            {sections.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={s.id === section.id ? 'true' : undefined}
                  onClick={() => {
                    onSelect(s.id);
                    setTocOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm ${
                    s.id === section.id ? 'bg-accent/15 font-semibold text-fg' : 'text-fg-soft hover:bg-surface-2'
                  }`}
                >
                  <span className="w-5 shrink-0 text-xs tabular-nums text-muted">{i + 1}</span>
                  <span className="flex-1">{s.title}</span>
                  {read[s.id] && (
                    <>
                      <Check size={14} aria-hidden="true" className="shrink-0 text-ok" />
                      <span className="sr-only">Leída</span>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <header>
        <h2 id="section-title" ref={headingRef} className="scroll-mt-24 text-2xl font-bold tracking-tight text-fg">
          {section.title}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {section.minutes} min de lectura
          {section.extra && <span> · Extra: no está en el curso, pero se usa mucho en el trabajo</span>}
        </p>
        {section.course.length > 0 && (
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-soft">
            <span>En el curso de Dalto:</span>
            {section.course.map((c) => (
              <a
                key={c.t}
                href={courseLink(c.t)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[32px] items-center gap-1 text-accent underline underline-offset-4 hover:brightness-110"
              >
                {c.label} ({c.t})
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ))}
          </p>
        )}
      </header>

      <div className="theory rise" key={section.id}>
        {state.status === 'loading' && <TheorySkeleton />}
        {state.status === 'error' && (
          <div role="alert" className="rounded-xl border border-danger/50 bg-danger/10 p-4">
            <p className="font-semibold text-fg">No se pudo cargar esta sección.</p>
            <p className="mt-1 text-sm text-fg-soft">Revisá tu conexión y volvé a intentar.</p>
            <button type="button" onClick={retry} className="mt-3 min-h-[44px] rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:brightness-110">
              Reintentar
            </button>
          </div>
        )}
        {state.status === 'ready' && (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {state.text}
          </ReactMarkdown>
        )}
      </div>

      <footer className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          aria-pressed={done}
          onClick={() => onToggleRead(section.id)}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold ${
            done ? 'border border-ok/50 bg-ok/10 text-ok' : 'bg-accent text-on-accent hover:brightness-110 active:brightness-95'
          }`}
        >
          <Check size={16} aria-hidden="true" />
          {done ? 'Sección leída' : 'Marcar como leída'}
        </button>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onSelect(sections[index - 1].id)}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm text-fg-soft hover:bg-surface-2 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Anterior
          </button>
          <button
            type="button"
            disabled={index === sections.length - 1}
            onClick={() => onSelect(sections[index + 1].id)}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm text-fg-soft hover:bg-surface-2 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Siguiente
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
}
