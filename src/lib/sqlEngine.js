// SQL engine client: downloads the .wasm (CDN first, local copy as a fallback) with
// a real percentage, starts the worker and offers run/schema with a time limit.
import wasmLocalUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { loadDatabaseScripts } from '../data/databases/index.js';

/* eslint-disable no-undef */
const CDN_URL = `https://cdn.jsdelivr.net/npm/sql.js@${__SQLJS_VERSION__}/dist/sql-wasm-browser.wasm`;
const EXPECTED_BYTES = __WASM_BYTES__;
/* eslint-enable no-undef */

const RUN_TIMEOUT_MS = 5000;
const CDN_TIMEOUT_MS = 8000;

let state = { status: 'idle', progress: 0, source: null, error: null, startedAt: 0 };
const listeners = new Set();
function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const getState = () => state;

let wasm = null;
let worker = null;
let workerReady = null;
let initPromise = null;
let seq = 0;
const pending = new Map();
const knownKeys = new Set();
const scriptCache = new Map();
const schemaCache = new Map();

async function fetchWasm(url, timeoutMs, onProgress) {
  const controller = new AbortController();
  const timer = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const total = Number(res.headers.get('content-length')) || EXPECTED_BYTES;
    const reader = res.body.getReader();
    const chunks = [];
    let received = 0;
    let reported = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      // Report every 5 points: each report re-renders the screen and more precision is not needed.
      const pct = Math.min(99, Math.round((received / total) * 100));
      if (pct - reported >= 5) {
        reported = pct;
        onProgress(pct);
      }
      if (timer) clearTimeout(timer); // if it is already downloading, do not cut it off by time
    }
    const out = new Uint8Array(received);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return out.buffer;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function createWorker() {
  const w = new Worker(new URL('./sql.worker.js', import.meta.url), { type: 'module' });
  w.onmessage = (event) => {
    const { id, ok, result, error } = event.data;
    const entry = pending.get(id);
    if (!entry) return;
    pending.delete(id);
    clearTimeout(entry.timer);
    if (ok) entry.resolve(result);
    else entry.reject(new Error(error));
  };
  w.onerror = (event) => {
    setState({ status: 'error', error: event.message || 'El worker del motor SQL falló.' });
  };
  return w;
}

function post(type, payload, timeoutMs) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = timeoutMs
      ? setTimeout(() => {
          pending.delete(id);
          restartWorker();
          reject(Object.assign(new Error('timeout'), { timeout: true }));
        }, timeoutMs)
      : null;
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, type, payload }, type === 'init' ? [payload.wasm] : []);
  });
}

function startWorker() {
  worker = createWorker();
  knownKeys.clear();
  // The worker gets a copy: the original is kept so the worker can be restarted.
  workerReady = post('init', { wasm: wasm.slice(0) });
  return workerReady;
}

function restartWorker() {
  if (worker) worker.terminate();
  for (const [id, entry] of pending) {
    clearTimeout(entry.timer);
    entry.reject(new Error('El motor se reinició.'));
    pending.delete(id);
  }
  startWorker().catch((e) => setState({ status: 'error', error: e.message }));
}

async function doInit() {
  setState({ status: 'loading', progress: 0, error: null, startedAt: Date.now(), source: 'cdn' });
  try {
    try {
      wasm = await fetchWasm(CDN_URL, CDN_TIMEOUT_MS, (p) => setState({ progress: p }));
    } catch {
      setState({ source: 'local', progress: 0 });
      wasm = await fetchWasm(wasmLocalUrl, 0, (p) => setState({ progress: p }));
    }
    await startWorker();
    setState({ status: 'ready', progress: 100 });
  } catch (e) {
    initPromise = null;
    setState({ status: 'error', error: e && e.message ? e.message : String(e) });
    throw e;
  }
}

export function initEngine() {
  if (!initPromise) initPromise = doInit();
  return initPromise;
}

export function retryEngine() {
  initPromise = null;
  return initEngine();
}

function hashText(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

async function baseScripts(dbId) {
  if (!scriptCache.has(dbId)) scriptCache.set(dbId, loadDatabaseScripts(dbId));
  return scriptCache.get(dbId);
}

async function resolveBase(dbId, setup) {
  await initEngine();
  await workerReady;
  const key = `${dbId}|${setup ? hashText(setup) : '-'}`;
  const scripts = knownKeys.has(key) ? undefined : [...(await baseScripts(dbId)), ...(setup ? [setup] : [])];
  return { key, scripts };
}

/**
 * Runs `sql` on a clean copy of the `dbId` database (plus `setup`, if any).
 * `verify` is an optional query that runs afterwards on the same database.
 */
export async function runQuery({ dbId, setup, sql, verify }) {
  let { key, scripts } = await resolveBase(dbId, setup);
  try {
    const result = await post('run', { key, scripts, sql, verify }, RUN_TIMEOUT_MS);
    knownKeys.add(key);
    return result;
  } catch (e) {
    if (e.timeout) {
      return {
        steps: [],
        error: `La consulta superó los ${RUN_TIMEOUT_MS / 1000} s y se canceló (timeout).`,
        errorSql: null,
        verify: null,
        ms: RUN_TIMEOUT_MS,
        timeout: true,
      };
    }
    if (e.message === 'NEED_SCRIPTS' || e.message === 'El motor se reinició.') {
      // the worker lost its cache: retry sending the scripts
      knownKeys.clear();
      ({ key, scripts } = await resolveBase(dbId, setup));
      return post('run', { key, scripts, sql, verify }, RUN_TIMEOUT_MS);
    }
    throw e;
  }
}

/** Tables, columns, keys and rows of the database (cached). */
export async function loadSchema(dbId, setup) {
  const cacheKey = `${dbId}|${setup || ''}`;
  if (schemaCache.has(cacheKey)) return schemaCache.get(cacheKey);
  const { key, scripts } = await resolveBase(dbId, setup);
  const result = await post('schema', { key, scripts }, RUN_TIMEOUT_MS);
  knownKeys.add(key);
  schemaCache.set(cacheKey, result);
  return result;
}
