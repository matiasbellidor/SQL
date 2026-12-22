// Environment-independent SQLite logic: used by the browser worker
// and by the Node scripts. It receives the sql.js `SQL` instance as a parameter.

export const MAX_ROWS = 1000;

/**
 * Registers the user-defined functions (UDFs) available in the lab.
 * SQLite has no CREATE FUNCTION: UDFs are registered from the host language.
 */
export function registerUdfs(db) {
  db.create_function('iva', (x) => (x === null || x === undefined ? null : Math.round(Number(x) * 1.21 * 100) / 100));
}

/** Creates a new database by running the scripts in order. */
export function buildDatabase(SQL, scripts) {
  const db = new SQL.Database();
  for (const script of scripts) db.exec(script);
  return db;
}

/** Opens a copy of an exported database (every run starts from a clean database). */
export function openDatabase(SQL, bytes) {
  const db = new SQL.Database(bytes);
  registerUdfs(db);
  return db;
}

/**
 * Runs a script with several statements and returns the result of each one.
 * It does not throw: if a statement fails, it returns what ran so far and the error.
 */
export function execSteps(db, sql, { maxRows = MAX_ROWS } = {}) {
  const steps = [];
  let error = null;
  let errorSql = null;
  let current = null;
  try {
    for (const stmt of db.iterateStatements(sql)) {
      current = stmt.getSQL().trim();
      const columns = stmt.getColumnNames();
      if (columns.length > 0) {
        const rows = [];
        let total = 0;
        while (stmt.step()) {
          total += 1;
          if (rows.length < maxRows) rows.push(stmt.get());
        }
        steps.push({ sql: current, kind: 'rows', columns, rows, totalRows: total, truncated: total > rows.length });
      } else {
        stmt.step();
        steps.push({ sql: current, kind: 'command', columns: [], rows: [], totalRows: 0, truncated: false, changes: db.getRowsModified() });
      }
      current = null;
    }
  } catch (e) {
    error = e && e.message ? e.message : String(e);
    errorSql = current;
  }
  return { steps, error, errorSql };
}

/** Reads tables, columns, keys and row counts of a database. */
export function readSchema(db) {
  const first = (res) => (res.length ? res[0].values : []);
  const objects = first(
    db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY rowid"),
  );
  return objects.map(([name, type]) => {
    const safe = name.replace(/'/g, "''");
    const columns = first(db.exec(`PRAGMA table_info('${safe}')`)).map(([, cname, ctype, notnull, , pk]) => ({
      name: cname,
      type: ctype || '',
      notNull: notnull === 1,
      pk: pk > 0,
    }));
    const fks = first(db.exec(`PRAGMA foreign_key_list('${safe}')`)).map(([, , table, from, to]) => ({ from, table, to }));
    let rowCount = 0;
    try {
      rowCount = db.exec(`SELECT COUNT(*) FROM "${name.replace(/"/g, '""')}"`)[0].values[0][0];
    } catch {
      rowCount = 0;
    }
    return { name, type, columns, fks, rowCount };
  });
}
