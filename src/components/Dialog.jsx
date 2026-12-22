import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Modal dialog using the native <dialog> element: focus trap, Escape to close
 * and click on the backdrop to close. `side="left"` renders it as a side drawer (mobile menu).
 */
export default function Dialog({ open, onClose, title, description, children, side, wide = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Full class names (not built with template strings) so Tailwind can detect them.
  const width = wide ? 'w-[min(94vw,48rem)]' : 'w-[min(94vw,36rem)]';
  const sizing = side
    ? 'm-0 mr-auto h-dvh max-h-none w-[min(88vw,22rem)] rounded-none border-y-0 border-l-0'
    : `m-auto max-h-[88dvh] ${width} rounded-xl`;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
      className={`${sizing} border border-line bg-surface p-0 text-fg shadow-raised open:flex open:flex-col`}
    >
      {open && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight">{title}</h2>
              {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div tabIndex={0} role="region" aria-label={title} className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            {children}
          </div>
        </>
      )}
    </dialog>
  );
}
