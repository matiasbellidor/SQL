// Progress calculations from the saved state. Pure functions: no React or localStorage.
import { LEVELS } from '../data/levels/index.js';

/** Items of a tab: theory sections or exercises. */
export const tabItems = (tab) => (tab.type === 'theory' ? tab.sections : tab.exercises);

export function isItemDone(tab, item, state) {
  return tab.type === 'theory' ? !!state.read[item.id] : !!state.completed[item.id];
}

export function tabStats(tab, state) {
  const items = tabItems(tab);
  const done = items.filter((it) => isItemDone(tab, it, state)).length;
  return { done, total: items.length, complete: items.length > 0 && done === items.length };
}

export function levelStats(level, state) {
  let done = 0;
  let total = 0;
  for (const tab of level.tabs) {
    const s = tabStats(tab, state);
    done += s.done;
    total += s.total;
  }
  return { done, total, complete: total > 0 && done === total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export function overallStats(state) {
  let done = 0;
  let total = 0;
  for (const level of LEVELS) {
    const s = levelStats(level, state);
    done += s.done;
    total += s.total;
  }
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

/** All exercises with their level and tab, for badges. */
export function allExercises() {
  const out = [];
  for (const level of LEVELS) {
    for (const tab of level.tabs) {
      if (tab.type === 'theory') continue;
      for (const exercise of tab.exercises) out.push({ level, tab, exercise });
    }
  }
  return out;
}
