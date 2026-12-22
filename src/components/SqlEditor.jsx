import { Suspense, lazy, useEffect, useRef, useState } from 'react';

// CodeMirror loads separately and only once the page has finished loading and the browser has
// some idle time. That way the text (what is seen first) does not compete with it.
//  - eager: the editor is the main control of the screen (exercises), so it always loads.
//  - default: it also waits until it is near the viewport (the theory lab on small screens,
//    where it sits far below the article).
// Note: IntersectionObserver ignores rootMargin for elements clipped by a scroll container,
// which is why exercise screens must use `eager`.
const SqlEditorCore = lazy(() => import('./SqlEditorCore.jsx'));

const idle = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 300));
const cancelIdle = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));

export default function SqlEditor({ minHeight = 168, eager = false, ...props }) {
  const [mount, setMount] = useState(false);
  const holder = useRef(null);

  useEffect(() => {
    if (mount) return undefined;
    let observer;
    let idleId;
    let cancelled = false;

    const observe = () => {
      if (cancelled || !holder.current) return;
      if (eager) {
        setMount(true);
        return;
      }
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          setMount(true);
        },
        { rootMargin: '400px' },
      );
      observer.observe(holder.current);
    };
    const afterLoad = () => {
      idleId = idle(observe);
    };

    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', afterLoad);
      observer?.disconnect();
      if (idleId) cancelIdle(idleId);
    };
  }, [mount, eager]);

  const placeholder = <div className="skeleton w-full" style={{ height: minHeight }} role="status" aria-label="Cargando el editor" />;

  return (
    <div ref={holder}>
      {mount ? (
        <Suspense fallback={placeholder}>
          <SqlEditorCore minHeight={minHeight} {...props} />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  );
}
