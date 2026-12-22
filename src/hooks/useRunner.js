import { useCallback, useRef, useState } from 'react';
import { runQuery } from '../lib/sqlEngine.js';
import { explainSqlError } from '../lib/friendlyError.js';
import { validateExercise } from '../lib/validate.js';

export const IDLE = { phase: 'idle', source: null, sql: '', steps: [], error: null, ms: null, validation: null };

const expectedCache = new Map();

/** Result of the exercise solution (computed once and reused). */
export function getExpected(exercise, dbId) {
  if (!expectedCache.has(exercise.id)) {
    const promise = runQuery({ dbId, setup: exercise.setup, sql: exercise.solution, verify: exercise.verify }).catch((e) => {
      expectedCache.delete(exercise.id);
      throw e;
    });
    expectedCache.set(exercise.id, promise);
  }
  return expectedCache.get(exercise.id);
}

/**
 * Runs queries and keeps the state of the latest result.
 * With `exercise` it also validates against the solution. A new run discards the previous one.
 */
export function useRunner() {
  const [state, setState] = useState(IDLE);
  const token = useRef(0);

  const reset = useCallback(() => {
    token.current += 1;
    setState(IDLE);
  }, []);

  const execute = useCallback(async ({ dbId, setup, sql, exercise = null, source = 'lab' }) => {
    const mine = ++token.current;
    setState({ ...IDLE, phase: 'running', source, sql });
    try {
      const res = await runQuery({ dbId, setup, sql, verify: exercise ? exercise.verify : undefined });
      if (mine !== token.current) return null;
      const error = res.error ? explainSqlError(res.error, res.errorSql) : null;
      let validation = null;
      if (exercise && !error) {
        const expected = await getExpected(exercise, dbId);
        if (mine !== token.current) return null;
        validation = validateExercise(exercise, res, expected);
      }
      setState({ phase: 'done', source, sql, steps: res.steps, error, ms: res.ms, validation });
      return { error, validation };
    } catch (e) {
      if (mine !== token.current) return null;
      const error = explainSqlError(e && e.message ? e.message : String(e));
      setState({ phase: 'done', source, sql, steps: [], error, ms: null, validation: null });
      return { error, validation: null };
    }
  }, []);

  return { state, execute, reset };
}
