import { useId } from 'react';

/**
 * Logo mark: a database cylinder with a selected row (the idea behind SELECT).
 * The cyan to violet gradient is used only here and in the progress bar: it is the brand trait.
 */
export function LogoMark({ size = 32, className = '', animated = false }) {
  const id = useId();
  const stroke = animated ? 'intro-stroke' : '';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <ellipse className={stroke} cx="16" cy="9" rx="9" ry="3.6" stroke={`url(#${id})`} strokeWidth="2" />
      <path className={stroke} d="M7 9v14c0 2 4 3.6 9 3.6s9-1.6 9-3.6V9" stroke={`url(#${id})`} strokeWidth="2" />
      <path
        className={animated ? 'intro-row' : ''}
        d="M7 14.6c0 2 4 3.6 9 3.6s9-1.6 9-3.6v3.8c0 2-4 3.6-9 3.6s-9-1.6-9-3.6z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

/** Logo mark and name. Below 380 px only the mark is shown: the name is in the page title. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark size={32} />
      <span className="hidden leading-tight min-[380px]:block">
        <span className="block text-base font-bold tracking-tight text-fg">Aprendé SQL</span>
        <span className="block text-xs text-muted">Curso interactivo</span>
      </span>
      <span className="sr-only min-[380px]:hidden">Aprendé SQL</span>
    </span>
  );
}
