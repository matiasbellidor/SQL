import { useCallback, useState } from 'react';

const KEY = 'aprende-sql:theme';
const META_COLOR = { dark: '#030712', light: '#f8fafc' };

/** Light or dark theme. The index.html script already applied the saved one before painting. */
export function useTheme() {
  const [theme, setThemeState] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

  const setTheme = useCallback((next) => {
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[next]);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* no storage: the change only lasts for this visit */
    }
    setThemeState(next);
  }, []);

  return [theme, setTheme];
}
