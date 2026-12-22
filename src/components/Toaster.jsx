import { useEffect } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { X } from 'lucide-react';
import { useToastStore } from '../store/useToastStore.js';
import { BADGES } from '../data/badges.js';
import BadgeIcon from './BadgeIcon.jsx';

const LIFETIME_MS = 7000;

function Toast({ toast }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const badge = BADGES.find((b) => b.id === toast.badgeId);

  useEffect(() => {
    const timer = setTimeout(() => dismiss(toast.id), LIFETIME_MS);
    return () => clearTimeout(timer);
  }, [dismiss, toast.id]);

  return (
    <m.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-raised"
    >
      {badge && (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-fill/15 text-brand">
          <BadgeIcon name={badge.icon} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-fg">{toast.title}</p>
        {toast.text && <p className="mt-1 text-sm text-fg-soft">{toast.text}</p>}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Cerrar aviso"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </m.li>
  );
}

/** Notices for unlocked badges. Announced to screen readers (aria-live). */
export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 sm:inset-x-auto sm:right-4 sm:w-96"
    >
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <Toast key={t.id} toast={t} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
