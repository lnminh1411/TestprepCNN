import { draw } from './powerups.js';
import { pickOrder, seeded, shuffled } from './random.js';
import { maxScore } from './scoring.js';
import { load, save, remove } from '../lib/store.js';

export { pickOrder, seeded, shuffled };

export function newSession(test, only = null) {
  const seed = crypto.randomUUID();
  const questions = only ? test.questions.filter((q) => only.includes(q.id)) : test.questions;
  const first = draw([]);
  const session = {
    slug: test.slug, seed, redo: Boolean(only),
    order: pickOrder(questions, seeded(seed)),
    i: 0, score: 0, streak: 0, bestStreak: 0, rights: 0, supersonicLeft: 0,
    held: [first, draw([first])],
    power: null, results: {},
  };
  saveSession(session);
  return session;
}
export const saveSession = (s) => save(`session:${s.slug}`, s);
export function loadSession(test) {
  const s = load(`session:${test.slug}`);
  if (!s?.order) return null;
  const ids = test.questions.map((q) => q.id);
  const exists = (id) => ids.includes(id);
  if (s.order.every(exists)) return s;
  // The test file changed since: keep the student's place, drop removed questions, ask new ones last.
  const played = s.order.slice(0, s.i).filter(exists);
  const left = [...s.order.slice(s.i).filter(exists), ...(s.redo ? [] : ids.filter((id) => !s.order.includes(id)))];
  return left.length ? { ...s, order: [...played, ...left], i: played.length } : null;
}
export const dropSession = (slug) => remove(`session:${slug}`);

export function summary(test, s) {
  const known = new Set(test.questions.map((q) => q.id)); // the test may have changed since
  const graded = s.order.filter((id) => known.has(id) && s.results[id]?.kind === 'graded');
  const correct = graded.filter((id) => s.results[id].share >= 1).length;
  const pct = graded.length ? Math.round(100 * graded.reduce((n, id) => n + s.results[id].share, 0) / graded.length) : 0;
  const wrong = s.order.filter((id) => known.has(id) && ['graded', 'free'].includes(s.results[id]?.kind) && s.results[id].share < 1);
  return { score: s.score, correct, total: graded.length, pct, wrong, bestStreak: s.bestStreak };
}

export const finalMood = (pct) => (pct >= 85 ? 'final_high' : pct >= 50 ? 'final_mid' : 'final_low');

/** Moves a finished session to history. Redo rounds do not touch the best score. */
export function finish(test, s) {
  const sum = summary(test, s);
  const best = load(`best:${s.slug}`);
  const isBest = !s.redo && sum.total > 0 && (!best || sum.score > best.score || best.score > maxScore(sum.total));
  if (isBest) save(`best:${s.slug}`, { score: sum.score, pct: sum.pct });
  save(`history:${s.slug}`, [{ at: Date.now(), redo: s.redo, score: sum.score, pct: sum.pct }, ...load(`history:${s.slug}`, [])].slice(0, 10));
  save(`last:${s.slug}`, { ...s, isBest });
  dropSession(s.slug);
}
