// Verifies the course content against the real engine (sql.js in Node):
//  - every solution runs without errors and validates against itself;
//  - no exercise can be passed by doing nothing (empty script);
//  - expected results are not empty (unless `allowEmpty`) and do not exceed MAX_ROWS;
//  - unique ids, hints, theory files, and no em dashes in the text.
// Usage: node scripts/verify-content.mjs [--verbose]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import initSqlJs from 'sql.js';
import { DATABASES } from '../src/data/databases/manifest.js';
import { buildDatabase, openDatabase, execSteps, MAX_ROWS } from '../src/lib/sqlCore.js';
import { validateExercise } from '../src/lib/validate.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const verbose = process.argv.includes('--verbose');
const { LEVELS } = await import(pathToFileURL(join(ROOT, 'src/data/levels/index.js')).href);

const SQL = await initSqlJs();
const baseBytes = new Map();

function baseFor(dbId, setup) {
  const key = `${dbId}|${setup || ''}`;
  if (!baseBytes.has(key)) {
    const scripts = DATABASES[dbId].files.map((f) => readFileSync(join(ROOT, 'src/data/databases', f), 'utf8'));
    if (setup) scripts.push(setup);
    const db = buildDatabase(SQL, scripts);
    baseBytes.set(key, db.export());
    db.close();
  }
  return baseBytes.get(key);
}

function run(dbId, setup, sql, verify) {
  const db = openDatabase(SQL, baseFor(dbId, setup));
  try {
    const main = execSteps(db, sql);
    const ver = verify && !main.error ? execSteps(db, verify) : null;
    return { ...main, verify: ver };
  } finally {
    db.close();
  }
}

let problems = 0;
const fail = (id, msg) => {
  problems += 1;
  console.log(`  FALLA ${id}: ${msg}`);
};

const seen = new Set();
let queryCount = 0;
let quizCount = 0;
let sectionCount = 0;

for (const level of LEVELS) {
  console.log(`\nNivel ${level.number}: ${level.title} (base ${level.db})`);
  for (const tab of level.tabs) {
    if (tab.type === 'theory') {
      for (const s of tab.sections) {
        sectionCount += 1;
        if (seen.has(s.id)) fail(s.id, 'id repetido');
        seen.add(s.id);
        const file = join(ROOT, 'src/data/theory', s.file);
        if (!existsSync(file)) fail(s.id, `falta el archivo de teoría ${s.file}`);
        else {
          const text = readFileSync(file, 'utf8');
          if (text.includes('—')) fail(s.id, 'la teoría contiene una raya larga (—)');
          // Every ```sql block in the theory must run without errors
          const blocks = [...text.matchAll(/```(sql|sqlerr)\n([\s\S]*?)```/g)].map((m) => ({ lang: m[1], code: m[2] }));
          blocks.forEach(({ lang, code }, i) => {
            const r = run(level.db, null, code);
            if (lang === 'sql' && r.error) fail(s.id, `el bloque sql #${i + 1} falla: ${r.error}`);
            if (lang === 'sqlerr' && !r.error) fail(s.id, `el bloque sqlerr #${i + 1} tendría que dar error y no lo da`);
          });
          if (verbose) console.log(`  teoría ${s.id}: ${blocks.length} bloques ejecutables`);
        }
      }
      continue;
    }

    console.log(` ${tab.title}: ${tab.exercises.length} ejercicios`);
    for (const ex of tab.exercises) {
      if (seen.has(ex.id)) fail(ex.id, 'id repetido');
      seen.add(ex.id);
      const text = JSON.stringify(ex);
      if (text.includes('—')) fail(ex.id, 'contiene una raya larga (—)');
      if (!ex.title || !ex.statement || !ex.explanation) fail(ex.id, 'faltan título, enunciado o explicación');

      if (ex.type === 'quiz') {
        quizCount += 1;
        if (!Array.isArray(ex.options) || ex.options.length < 2) fail(ex.id, 'el quiz necesita opciones');
        if (!(ex.answer >= 0 && ex.answer < ex.options.length)) fail(ex.id, 'respuesta fuera de rango');
        continue;
      }

      queryCount += 1;
      if (!ex.solution) {
        fail(ex.id, 'falta la solución');
        continue;
      }
      if (!ex.hints || ex.hints.length === 0) fail(ex.id, 'faltan pistas');
      const dbId = ex.db || tab.db || level.db;
      const expected = run(dbId, ex.setup, ex.solution, ex.verify);
      if (expected.error) {
        fail(ex.id, `la solución falla: ${expected.error}`);
        continue;
      }
      if (expected.verify && expected.verify.error) {
        fail(ex.id, `la verificación falla: ${expected.verify.error}`);
        continue;
      }
      const sets = (expected.verify ? expected.verify.steps : expected.steps).filter((s) => s.kind === 'rows');
      if (sets.length === 0) fail(ex.id, 'la solución no devuelve ninguna tabla');
      const last = sets[sets.length - 1];
      if (last) {
        if (last.truncated || last.totalRows > MAX_ROWS) fail(ex.id, `devuelve más de ${MAX_ROWS} filas`);
        if (last.totalRows === 0 && !ex.allowEmpty) fail(ex.id, 'el resultado esperado está vacío');
      }
      const self = validateExercise(ex, expected, expected);
      if (!self.ok) fail(ex.id, `la solución no pasa su propia validación: ${self.message}`);

      // An empty script must not pass the exercise
      const blank = run(dbId, ex.setup, '-- vacío', ex.verify);
      const blankResult = validateExercise(ex, blank, expected);
      if (blankResult.ok) fail(ex.id, 'un script vacío aprueba el ejercicio');

      if (verbose) console.log(`  ${ex.id} ok: ${last ? last.totalRows : 0} filas, columnas [${last ? last.columns.join(', ') : ''}]`);
    }
  }
}

// Badges: with an empty course none is unlocked and with everything completed all are
const { evaluateBadges } = await import(pathToFileURL(join(ROOT, 'src/lib/badges.js')).href);
{
  const everyExercise = {};
  const everySection = {};
  for (const level of LEVELS) {
    for (const tab of level.tabs) {
      if (tab.type === 'theory') tab.sections.forEach((s) => (everySection[s.id] = true));
      else tab.exercises.forEach((e) => (everyExercise[e.id] = { at: 1, attempts: 1, hints: 0, solution: false }));
    }
  }
  const empty = evaluateBadges({ completed: {}, read: {} });
  const full = evaluateBadges({ completed: everyExercise, read: everySection });
  for (const b of empty) if (b.unlocked) fail(b.badge.id, 'está desbloqueado con el curso vacío');
  for (const b of full) if (!b.unlocked) fail(b.badge.id, `no se desbloquea con el curso completo (${b.current}/${b.total})`);
  for (const b of full) if (b.total === 0) fail(b.badge.id, 'su criterio no coincide con ningún ejercicio');
  console.log(`\n${full.length} logros comprobados (vacío: 0 desbloqueados, completo: ${full.filter((b) => b.unlocked).length}).`);
}

// UI text without em dashes
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
for (const file of walk(join(ROOT, 'src')).filter((f) => /\.(jsx?|md|css|html)$/.test(f))) {
  if (readFileSync(file, 'utf8').includes('—')) fail(file.replace(ROOT, ''), 'contiene una raya larga (—)');
}

console.log(`\n${queryCount} ejercicios de código, ${quizCount} quizzes, ${sectionCount} secciones de teoría.`);
if (problems > 0) {
  console.log(`${problems} problema(s).`);
  process.exit(1);
}
console.log('Contenido verificado: todo en orden.');
