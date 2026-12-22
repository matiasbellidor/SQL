// Exercise validation: compares the result of the user's query with the
// expected one by columns and rows, never by the SQL text.

const PRECISION = 1e6;

function normalizeValue(v) {
  if (v === null || v === undefined) return 'N:';
  if (typeof v === 'number') return `n:${Math.round(v * PRECISION) / PRECISION}`;
  if (v instanceof Uint8Array) return `b:${v.length}`;
  return `s:${String(v)}`;
}

const rowKey = (row) => JSON.stringify(row.map(normalizeValue));

export function formatValue(v) {
  if (v === null || v === undefined) return 'NULL';
  if (v instanceof Uint8Array) return `[BLOB ${v.length} bytes]`;
  return String(v);
}

const formatRow = (row) => `(${row.map(formatValue).join(', ')})`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const fail = (code, message) => ({ ok: false, code, message, notes: [] });

/**
 * Compares two result sets { columns, rows }.
 * - Columns are matched by name (case-insensitive) if they all exist;
 *   otherwise by position.
 * - Rows are compared as a set, or in order if `ordered` is true.
 * - With `strictNames`, column names must match as well.
 */
export function compareResults(actual, expected, { ordered = false, strictNames = false } = {}) {
  const eCols = expected.columns;
  const aCols = actual.columns;

  if (aCols.length !== eCols.length) {
    return fail(
      'columns',
      `Se esperaban ${plural(eCols.length, 'columna', 'columnas')} (${eCols.join(', ')}) y tu consulta devuelve ${aCols.length} (${aCols.join(', ')}).`,
    );
  }

  const lower = aCols.map((c) => c.toLowerCase());
  const mapping = eCols.map((c) => lower.indexOf(c.toLowerCase()));
  const byName = mapping.every((i) => i >= 0) && new Set(mapping).size === mapping.length;
  const order = byName ? mapping : eCols.map((_, i) => i);

  if (strictNames && !byName) {
    return fail('names', `Los nombres de las columnas tienen que ser: ${eCols.join(', ')}. Usá AS para ponerles alias.`);
  }

  const aRows = actual.rows.map((r) => order.map((i) => r[i]));
  const eRows = expected.rows;

  if (aRows.length !== eRows.length) {
    const diff = aRows.length - eRows.length;
    const hint =
      diff > 0
        ? 'Sobran filas: revisá el filtro (WHERE o HAVING) o los duplicados (DISTINCT, JOIN).'
        : 'Faltan filas: puede que el filtro sea demasiado estricto o que falte incluir algún caso (por ejemplo NULL).';
    return fail('rowcount', `Tu resultado tiene ${plural(aRows.length, 'fila', 'filas')} y se esperaban ${eRows.length}. ${hint}`);
  }

  const aKeys = aRows.map(rowKey);
  const eKeys = eRows.map(rowKey);

  // Set (multiset) comparison: count each row.
  const counts = new Map();
  for (const k of eKeys) counts.set(k, (counts.get(k) || 0) + 1);
  let extraIndex = -1;
  aKeys.forEach((k, i) => {
    const left = counts.get(k) || 0;
    if (left === 0) {
      if (extraIndex < 0) extraIndex = i;
    } else {
      counts.set(k, left - 1);
    }
  });
  if (extraIndex >= 0) {
    // number of the learner's rows that have no match in the expected result
    const expectedKeys = new Set(eKeys);
    const wrong = aKeys.filter((k) => !expectedKeys.has(k)).length;
    return fail(
      'values',
      `Hay ${plural(Math.max(wrong, 1), 'fila que no coincide', 'filas que no coinciden')} con lo esperado. Por ejemplo, tu fila ${formatRow(aRows[extraIndex])} no está en el resultado correcto. Revisá los valores calculados, el filtro y las columnas elegidas.`,
    );
  }

  if (ordered) {
    const firstDiff = aKeys.findIndex((k, i) => k !== eKeys[i]);
    if (firstDiff >= 0) {
      return fail(
        'order',
        `Las filas son las correctas, pero el orden no coincide (la fila ${firstDiff + 1} es distinta). Revisá ORDER BY: columna, ASC o DESC y los desempates.`,
      );
    }
  }

  const notes = [];
  if (!byName) {
    notes.push(`Tus columnas tienen otros nombres que el ejemplo (${eCols.join(', ')}). Los valores coinciden, así que cuenta como correcto.`);
  }
  return { ok: true, code: 'ok', message: 'Tu resultado coincide con el esperado.', notes };
}

/** Steps that returned a result table (SELECT, PRAGMA, EXPLAIN...). */
const rowSteps = (steps) => steps.filter((s) => s.kind === 'rows');

/**
 * Validates the result of an exercise.
 * - If there are `verifySteps` (verification query), the last result of that query is compared.
 * - With compare 'all', every SELECT of the script is compared, in order.
 * - By default the last result of the script is compared.
 */
export function validateExercise(exercise, userRun, expectedRun) {
  const opts = { ordered: !!exercise.ordered, strictNames: !!exercise.strictNames };
  const pick = (run) => (run.verify ? rowSteps(run.verify.steps) : rowSteps(run.steps));

  const aSets = pick(userRun);
  const eSets = pick(expectedRun);

  if (aSets.length === 0) {
    return fail(
      'noresult',
      exercise.verify
        ? 'No se pudo verificar tu resultado. Revisá que hayas creado lo que pide el enunciado.'
        : 'Tu script no devolvió ninguna tabla de resultados. Terminá con un SELECT que muestre lo pedido.',
    );
  }

  if (exercise.compare === 'all') {
    if (aSets.length !== eSets.length) {
      return fail(
        'selects',
        `El enunciado pide ${plural(eSets.length, 'consulta SELECT', 'consultas SELECT')} que muestren resultados y tu script tiene ${aSets.length}.`,
      );
    }
    for (let i = 0; i < eSets.length; i++) {
      const r = compareResults(aSets[i], eSets[i], opts);
      if (!r.ok) return { ...r, message: `Consulta SELECT ${i + 1} de ${eSets.length}: ${r.message}` };
    }
    return { ok: true, code: 'ok', message: 'Tus resultados coinciden con los esperados.', notes: [] };
  }

  return compareResults(aSets[aSets.length - 1], eSets[eSets.length - 1], opts);
}
