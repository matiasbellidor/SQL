// The three course levels. Array order is navigation order.
import { basicLevel } from './basicLevels.js';
import { intermediateLevel } from './intermediateLevels.js';
import { advancedLevel } from './advancedLevels.js';

export const LEVELS = [basicLevel, intermediateLevel, advancedLevel];

export const getLevel = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
export const getTab = (level, tabId) => level.tabs.find((t) => t.id === tabId) || level.tabs[0];

/** Database of an exercise: the exercise's own, otherwise the tab's, otherwise the level's. */
export const resolveDb = (level, tab, exercise) => exercise.db || tab.db || level.db;

/** Link to the exact minute of Dalto's course. `t` comes as "m:ss" or "h:mm:ss". */
export const COURSE_URL = 'https://www.youtube.com/watch?v=DFg1V-rO6Pg';
export function courseLink(t) {
  const parts = t.split(':').map(Number);
  const seconds = parts.reduce((acc, n) => acc * 60 + n, 0);
  return `${COURSE_URL}&t=${seconds}s`;
}
