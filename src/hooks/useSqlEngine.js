import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { subscribe, getState, initEngine, retryEngine, runQuery, loadSchema } from '../lib/sqlEngine.js';

const SLOW_AFTER_MS = 6000; // after this time, loading shows a progress bar with a percentage

/** State of the SQL engine (sql.js) and actions to run queries. */
export function useSqlEngine() {
  const engine = useSyncExternalStore(subscribe, getState, getState);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    initEngine().catch(() => {});
  }, []);

  useEffect(() => {
    if (engine.status !== 'loading') {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [engine.status, engine.source]);

  const retry = useCallback(() => {
    retryEngine().catch(() => {});
  }, []);

  return {
    status: engine.status, // idle | loading | ready | error
    progress: engine.progress,
    source: engine.source,
    error: engine.error,
    slow,
    retry,
    run: runQuery,
    schema: loadSchema,
  };
}

export default useSqlEngine;
