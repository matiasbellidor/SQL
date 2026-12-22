// Persistent course state (localStorage): solved exercises, theory read,
// editor drafts, badges and the last location. Nothing leaves the browser.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { evaluateBadges } from '../lib/badges.js';
import { useToastStore } from './useToastStore.js';

export const STORAGE_KEY = 'aprende-sql:v1';

const initial = () => ({
  completed: {}, // id -> { at, attempts, hints, solution }
  attempts: {}, // id -> attempts (runs)
  hints: {}, // id -> hints opened
  solutionSeen: {}, // id -> true
  read: {}, // section id -> true
  drafts: {}, // exercise id -> SQL written
  badges: {}, // badge id -> date
  nav: { levelId: 'basico', tabId: 'teoria' },
  lastItem: {}, // "level:tab" -> id of the last opened item
});

/** Detects new badges and notifies. Called after any change that may unlock one. */
function checkBadges(get, set) {
  const state = get();
  const fresh = evaluateBadges(state).filter((b) => b.unlocked && !state.badges[b.badge.id]);
  if (fresh.length === 0) return;
  const now = Date.now();
  set({ badges: { ...state.badges, ...Object.fromEntries(fresh.map((b) => [b.badge.id, now])) } });
  const { push } = useToastStore.getState();
  fresh.forEach((b) => push({ kind: 'badge', title: `Logro desbloqueado: ${b.badge.name}`, text: b.badge.description, badgeId: b.badge.id }));
}

export const useProgressStore = create(
  persist(
    (set, get) => ({
      ...initial(),

      recordAttempt: (id) => set((s) => ({ attempts: { ...s.attempts, [id]: (s.attempts[id] || 0) + 1 } })),

      revealHint: (id, count) => set((s) => ({ hints: { ...s.hints, [id]: Math.max(s.hints[id] || 0, count) } })),

      viewSolution: (id) => set((s) => ({ solutionSeen: { ...s.solutionSeen, [id]: true } })),

      /** Marks an exercise as solved (only the first time it stores how it was solved). */
      complete: (id) => {
        const s = get();
        if (s.completed[id]) return;
        set({
          completed: {
            ...s.completed,
            [id]: { at: Date.now(), attempts: s.attempts[id] || 1, hints: s.hints[id] || 0, solution: !!s.solutionSeen[id] },
          },
        });
        checkBadges(get, set);
      },

      toggleRead: (id) => {
        const s = get();
        const read = { ...s.read };
        if (read[id]) delete read[id];
        else read[id] = true;
        set({ read });
        checkBadges(get, set);
      },

      setDraft: (id, sql) => set((s) => ({ drafts: { ...s.drafts, [id]: sql } })),

      setNav: (levelId, tabId) => set({ nav: { levelId, tabId } }),
      setLastItem: (levelId, tabId, itemId) => set((s) => ({ lastItem: { ...s.lastItem, [`${levelId}:${tabId}`]: itemId } })),

      /** Deletes all saved progress (the "Borrar mi progreso" button). */
      reset: () => {
        set(initial());
        useToastStore.getState().clear();
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (s) => ({
        completed: s.completed,
        attempts: s.attempts,
        hints: s.hints,
        solutionSeen: s.solutionSeen,
        read: s.read,
        drafts: s.drafts,
        badges: s.badges,
        nav: s.nav,
        lastItem: s.lastItem,
      }),
    },
  ),
);
