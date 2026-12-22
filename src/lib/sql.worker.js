// Worker that runs SQLite (sql.js). It runs off the main thread so a
// heavy query does not freeze the UI and can be cancelled on timeout.
import initSqlJs from 'sql.js/dist/sql-wasm-browser.js';
import { buildDatabase, openDatabase, execSteps, readSchema, MAX_ROWS } from './sqlCore.js';

let SQL = null;
const bases = new Map(); // key -> bytes of the already built database

function ensureBase(key, scripts) {
  if (bases.has(key)) return bases.get(key);
  if (!scripts) throw new Error('NEED_SCRIPTS');
  const db = buildDatabase(SQL, scripts);
  const bytes = db.export();
  db.close();
  bases.set(key, bytes);
  return bytes;
}

self.onmessage = async (event) => {
  const { id, type, payload } = event.data;
  try {
    if (type === 'init') {
      SQL = await initSqlJs({ wasmBinary: payload.wasm });
      self.postMessage({ id, ok: true });
      return;
    }
    if (!SQL) throw new Error('El motor SQL todavía no está listo.');

    if (type === 'run') {
      const bytes = ensureBase(payload.key, payload.scripts);
      const db = openDatabase(SQL, bytes);
      try {
        const t0 = performance.now();
        const main = execSteps(db, payload.sql, { maxRows: payload.maxRows || MAX_ROWS });
        const verify = payload.verify && !main.error ? execSteps(db, payload.verify, { maxRows: payload.maxRows || MAX_ROWS }) : null;
        self.postMessage({ id, ok: true, result: { ...main, verify, ms: Math.round((performance.now() - t0) * 10) / 10 } });
      } finally {
        db.close();
      }
      return;
    }

    if (type === 'schema') {
      const bytes = ensureBase(payload.key, payload.scripts);
      const db = openDatabase(SQL, bytes);
      try {
        self.postMessage({ id, ok: true, result: readSchema(db) });
      } finally {
        db.close();
      }
      return;
    }

    throw new Error(`Mensaje desconocido: ${type}`);
  } catch (e) {
    self.postMessage({ id, ok: false, error: e && e.message ? e.message : String(e) });
  }
};
