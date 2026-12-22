import { useEffect, useState } from 'react';
import { LogoMark } from './Logo.jsx';

const SEEN_KEY = 'aprende-sql:intro';
const DURATION_MS = 1650;

/**
 * Brand intro: the logo mark draws itself and fades out. It blocks nothing:
 * the content is already underneath and receives clicks from the start.
 * Shown once per session and skipped with "reduce motion".
 */
export default function IntroSplash() {
  const [show, setShow] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return sessionStorage.getItem(SEEN_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return undefined;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* no sessionStorage: it is shown every time, no harm done */
    }
    const timer = setTimeout(() => setShow(false), DURATION_MS);
    return () => clearTimeout(timer);
  }, [show]);

  if (!show) return null;

  return (
    <div className="intro pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-bg" aria-hidden="true">
      <div className="flex flex-col items-center gap-4">
        <LogoMark size={88} animated />
        <p className="intro-word text-2xl font-bold tracking-tight text-fg">Aprendé SQL</p>
      </div>
    </div>
  );
}
