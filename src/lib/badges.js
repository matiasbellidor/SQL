// Evaluates the badges against the saved progress.
import { BADGES } from '../data/badges.js';
import { LEVELS } from '../data/levels/index.js';
import { allExercises, overallStats } from './progress.js';

/** For each badge: { badge, current, total, unlocked }. */
export function evaluateBadges(state) {
  const exercises = allExercises();
  const done = (id) => !!state.completed[id];
  const countDone = (list) => list.filter((e) => done(e.exercise.id)).length;

  return BADGES.map((badge) => {
    const c = badge.criterion;
    let current = 0;
    let total = 1;

    if (c.type === 'count') {
      total = c.count;
      current = Math.min(c.count, countDone(exercises));
    } else if (c.type === 'clean') {
      total = c.count;
      const clean = exercises.filter(
        (e) => done(e.exercise.id) && !state.completed[e.exercise.id].hints && !state.completed[e.exercise.id].solution,
      );
      current = Math.min(c.count, clean.length);
    } else if (c.type === 'topics') {
      const list = exercises.filter((e) => c.topics.includes(e.exercise.topic));
      total = list.length;
      current = countDone(list);
    } else if (c.type === 'tab') {
      const list = exercises.filter((e) => e.level.id === c.levelId && e.tab.id === c.tabId);
      total = list.length;
      current = countDone(list);
    } else if (c.type === 'level') {
      const list = exercises.filter((e) => e.level.id === c.levelId);
      total = list.length;
      current = countDone(list);
    } else if (c.type === 'theory') {
      const sections = LEVELS.flatMap((l) => l.tabs.filter((t) => t.type === 'theory').flatMap((t) => t.sections));
      total = sections.length;
      current = sections.filter((s) => state.read[s.id]).length;
    } else if (c.type === 'everything') {
      const s = overallStats(state);
      total = s.total;
      current = s.done;
    }

    return { badge, current, total, unlocked: total > 0 && current >= total };
  });
}
