/** @type {import('tailwindcss').Config} */

// Colors come from CSS variables (src/index.css) so dark and light mode
// share the same classes. Palette: slate/gray neutrals + a cyan accent for action,
// violet for brand and hints, emerald only for "correct".
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        'surface-2': token('surface-2'),
        line: token('line'),
        'line-strong': token('line-strong'),
        fg: token('fg'),
        'fg-soft': token('fg-soft'),
        muted: token('muted'),
        accent: token('accent'),
        'on-accent': token('on-accent'),
        brand: token('brand'),
        'brand-fill': token('brand-fill'),
        ok: token('ok'),
        danger: token('danger'),
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        // a single elevation shadow: used by dialogs and the menu drawer
        raised: '0 12px 40px -12px rgb(0 0 0 / 0.45)',
      },
    },
  },
  plugins: [],
};
