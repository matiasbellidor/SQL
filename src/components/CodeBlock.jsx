import { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import { highlightSql } from '../lib/highlight.js';

const LABELS = {
  sql: 'SQL',
  sqlerr: 'SQL (da error a propósito)',
  sqlx: 'SQL de otro motor: no se ejecuta acá',
  js: 'JavaScript',
  text: 'Esquema',
};

/** Code block for the theory. sql and sqlerr blocks can be run in the lab. */
export default function CodeBlock({ lang, code, onTry }) {
  const [copied, setCopied] = useState(false);
  const runnable = (lang === 'sql' || lang === 'sqlerr') && onTry;
  const isSql = lang === 'sql' || lang === 'sqlerr' || lang === 'sqlx';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* the clipboard may be blocked: not critical */
    }
  };

  return (
    <div className="code-block mb-4 overflow-hidden rounded-xl border border-line bg-[rgb(var(--code-bg))]">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-1">
        <span className="text-xs font-medium text-muted">{LABELS[lang] || lang}</span>
        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={copy}
            className="flex min-h-[40px] items-center gap-2 rounded-lg px-2 text-xs text-fg-soft hover:bg-surface-2"
          >
            {copied ? <Check size={14} aria-hidden="true" className="text-ok" /> : <Copy size={14} aria-hidden="true" />}
            <span aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
          {runnable && (
            <button
              type="button"
              onClick={() => onTry(code)}
              className="flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-3 text-xs font-semibold text-on-accent hover:brightness-110 active:brightness-95"
            >
              <Play size={14} aria-hidden="true" />
              Probar
            </button>
          )}
        </span>
      </div>
      <pre className="m-0 overflow-x-auto px-4 py-3 text-[13px] leading-relaxed text-fg">
        <code>
          {isSql
            ? highlightSql(code).map((t, i) => (t.cls ? <span key={i} className={t.cls}>{t.text}</span> : t.text))
            : code}
        </code>
      </pre>
    </div>
  );
}
