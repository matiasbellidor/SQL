import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, statSync } from 'node:fs';

// The installed sql.js version pins the .wasm URL on the CDN (it must match the JS).
const sqljs = JSON.parse(readFileSync('./node_modules/sql.js/package.json', 'utf8'));
const wasmBytes = statSync('./node_modules/sql.js/dist/sql-wasm-browser.wasm').size;

// https://vite.dev/config/
export default defineConfig({
  // Relative paths: the app works the same at a domain root or in a subdirectory (GitHub Pages).
  base: './',
  plugins: [react()],
  define: {
    __SQLJS_VERSION__: JSON.stringify(sqljs.version),
    __WASM_BYTES__: JSON.stringify(wasmBytes),
  },
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 700 },
});
