# Aprendé SQL: interactive SQL course

A single-page web app for learning SQL, with the user interface and all course content in **Spanish**. It is based on the structure of Dalto's course [*Curso de SQL desde CERO (Completo)*](https://www.youtube.com/watch?v=DFg1V-rO6Pg) and aims at data roles in a corporate setting.

Everything runs in the browser: queries execute on a real SQLite engine ([sql.js](https://github.com/sql-js/sql.js), SQLite compiled to WebAssembly). There is no backend and no account.

| Dark, theory with the SQL lab | Light, corporate challenge |
|---|---|
| ![Theory with the lab](docs/screenshots/desktop-dark-theory.png) | ![Corporate challenge](docs/screenshots/desktop-light-challenge.png) |

## What is inside

- **3 levels, 3 tabs each** (the level 3 third tab is the final project):

  | Level | Theory | Practice | Challenges / project |
  |---|---|---|---|
  | 1. Fundamentals | 9 sections | 26 exercises | 6 corporate challenges |
  | 2. Intermediate queries | 8 sections | 20 exercises | 6 corporate challenges |
  | 3. Design and performance | 8 sections | 14 exercises | Final project: conversion funnel and cohort retention (6 steps) |

- **25 theory sections**, each linking to the matching minute of Dalto's video (timestamps come from the video's chapter list).
- **78 exercises** (68 SQL, 10 quizzes), each with progressive hints, a solution, an explanation and a link to its expected result.
- **SQL editor** (CodeMirror 6) with highlighting and autocomplete of the current tables and columns. `Ctrl`/`⌘` + `Enter` runs the query.
- **Validation by result, not by text**: the learner's result set is compared with the solution's by columns and rows (see below).
- **SQL lab in the theory**: every `sql` code block has a *Probar* button that runs it against the level's database.
- **Schema explorer**, result table with sticky header, and a bar chart for label + number results.
- **Progress** saved in `localStorage`, progress bars and check marks per level/tab, and **12 badges** (for example *Maestro de Joins*, *Analista de Datos*).
- Dark mode by default, light mode optional. Responsive from 320 px to desktop. Keyboard accessible (axe: 0 violations on the audited screens).

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
```

Requires Node 20.19+ or 22.12+ (the range Vite 8 supports). Developed and tested with Node 24.

### Scripts

| Script | What it does |
|---|---|
| `npm run verify` | Runs every solution and every theory SQL block against the real engine, checks that an empty script cannot pass any exercise, that every badge is reachable and that text has no em dashes. |
| `npm run check` | `verify` + production build. |
| `npm run generate:data` | Regenerates `src/data/databases/*Data.sql` (deterministic, fixed seed). |
| `node scripts/qa/smoke.cjs [url]` | End-to-end smoke test with Playwright (see the header of the file; set `PLAYWRIGHT_DIR`). |

## How it works

### Architecture

```text
src/
  components/    Sidebar, TabBar, TheoryViewer, ExercisePanel, ResultPanel, ResultTable, SqlEditor...
  pages/         Dashboard (three-column layout)
  hooks/         useSqlEngine, useRunner, useTheme
  lib/           sqlEngine (client), sql.worker (SQLite in a Web Worker), sqlCore, validate, friendlyError
  store/         Zustand stores (persisted progress, toasts)
  data/
    levels/      basicLevels.js, intermediateLevels.js, advancedLevels.js (exercises, hints, solutions)
    theory/      Markdown, one file per section
    databases/   *Schema.sql and *Data.sql, plus manifest.js (which scripts each database uses)
scripts/         generate-data, verify-content, qa/smoke
```

### Execution engine

- SQLite runs inside a **Web Worker**, so a heavy query never freezes the page. If a query takes more than 5 seconds the worker is terminated and recreated (an infinite recursive CTE is cancelled and the lab keeps working).
- The `.wasm` file is downloaded from the **jsDelivr CDN** with a real progress percentage. If the CDN fails, a copy bundled in the build is used.
- Each run starts from a **fresh copy** of the level's database (built once from the `.sql` scripts and cached as bytes), so learners can `DROP` or `DELETE` freely.
- A user-defined function `iva(x)` is registered with `db.create_function` to demonstrate UDFs, because SQLite has no `CREATE FUNCTION`.

### Validation

`src/lib/validate.js` compares result sets, never SQL text:

1. Same number of columns.
2. Columns are matched by name (case-insensitive) when all expected names exist, otherwise by position. `strictNames` makes aliases mandatory.
3. Same number of rows, then the rows as a multiset (or in order when `ordered` is set).
4. Numbers are compared with a 1e-6 tolerance.

Exercises that change the database (`CREATE VIEW`, `INSERT`, transactions, triggers) use a hidden `verify` query that runs after the learner's script, or `compare: 'all'` to check every `SELECT` of the script. Error messages from SQLite are translated into Spanish with the likely cause.

### Databases

Fictional data, generated by `scripts/generate-data.mjs`:

| Database | Used by | Tables |
|---|---|---|
| `northwind` | Level 1 | Customers, Employees, Suppliers, Categories, Products (simplified Northwind) |
| `sales` | Levels 2 and 3 | the above + Shippers, Orders, OrderDetails (330 orders, 2026) |
| `analytics` | Final project | users (800), events (funnel), purchases |

Exercises can add a `setup` script (extra tables for transactions, triggers, normalization).

### Design decisions

- **CodeMirror 6 instead of Monaco.** Both were allowed. Monaco loads several MB from a CDN on every visit; CodeMirror is bundled (~120 KB gzipped), works offline and is loaded lazily after the page is idle.
- **Markdown files for theory** instead of strings inside JS: easier to write and review, and each section is its own chunk.
- **Tailwind with CSS variables** for the palette, so the dark and light themes share the same classes.
- **No chart library.** The bar chart is plain HTML, readable by screen readers.
- Level 3 includes normalization, indexes, views, transactions, procedures and user-defined functions as requested. In Dalto's course, normalization, indexes and views belong to the intermediate section; the order here follows the project brief.
- Stored procedures do not exist in SQLite, so they are explained in theory (MySQL and SQL Server syntax shown as non-runnable blocks) and practiced with quizzes. Triggers, which SQLite does support, are practiced for real.

## Privacy

Progress is stored only in the browser (`localStorage`). There are no cookies, analytics or accounts. The only network requests are the `.wasm` download from jsDelivr (with a local fallback) and the external links (the course and LinkedIn), which open in a new tab. The footer has a *Borrar mi progreso* button that deletes everything.

## Credits

- Created by **Matías Rodrigo Bellido** ([LinkedIn](https://www.linkedin.com/in/matiasbellido)).
- Based on the SQL course by **Dalto**: <https://www.youtube.com/watch?v=DFg1V-rO6Pg>.
- This is an independent project, not affiliated with or endorsed by Dalto. Course content, exercises and data are original.
- Fonts: [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both under the SIL Open Font License, self-hosted through Fontsource.
