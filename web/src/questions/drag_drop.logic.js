import { countBlanks, norm, share } from './_drag.js';

const bad = (list) => !Array.isArray(list) || list.some((x) => typeof x !== 'string' || !x.trim());

/** Chip texts: the answers in blank order, then the distractors. */
export const texts = (q) => [...q.answers, ...(q.distractors ?? [])];
export const isRight = (q, s, i) => norm(texts(q)[i]) === norm(q.answers[s]);

export default {
  type: 'drag_drop',
  kind: 'graded',
  time: 45,
  validate(q, fail) {
    if (typeof q.text !== 'string' || !q.text.trim()) return fail('missing "text"');
    if (bad(q.answers)) return fail('"answers" must be an array of non-empty strings');
    if (q.distractors !== undefined && bad(q.distractors)) fail('"distractors" must be an array of non-empty strings');
    const n = countBlanks(q.text);
    if (!n) fail('"text" needs at least one blank, written ___ outside of $math$');
    else if (n !== q.answers.length) fail(`"text" has ${n} blanks (___) but "answers" has ${q.answers.length}`);
  },
  /** answer = chip index in each blank */
  grade: (q, answer) => share(answer, q.answers.length, (s, i) => isRight(q, s, i)),
};
