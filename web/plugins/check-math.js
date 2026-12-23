import { MATH, math } from '../src/lib/rich.js';

const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

/** Formulas KaTeX cannot draw. Apart from read-tests.js, so the API does not load KaTeX. */
export const checkMath = (tests) =>
  Object.values(tests).flatMap((t) => t.questions.flatMap((q) => [...new Set(strings(q).flatMap((s) => s.match(MATH) ?? []))].flatMap((m) => {
    try {
      math(m, true);
      return [];
    } catch (e) {
      return [`${t.slug} > question "${q.id}": formula ${m} cannot be drawn: ${e.message}`];
    }
  })));
