// Loads the .sql scripts of each practice database (browser only, with Vite).
import { DATABASES } from './manifest.js';

const raw = import.meta.glob('./*.sql', { query: '?raw', import: 'default' });

export { DATABASES };

/** Returns the text of each database script, in the order they run. */
export function loadDatabaseScripts(dbId) {
  const db = DATABASES[dbId];
  if (!db) return Promise.reject(new Error(`Base desconocida: ${dbId}`));
  return Promise.all(
    db.files.map((file) => {
      const loader = raw[`./${file}`];
      if (!loader) throw new Error(`Falta el script ${file}`);
      return loader();
    }),
  );
}
