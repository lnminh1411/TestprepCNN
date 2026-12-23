import { norm, share } from './_drag.js';

/** Is item i right at position pos? Equal texts can swap places. */
export const isRight = (q, pos, i) => norm(q.items[i]) === norm(q.items[pos]);

export default {
  type: 'reorder',
  kind: 'graded',
  time: 45,
  validate(q, fail) {
    if (!Array.isArray(q.items) || q.items.length < 3 || q.items.length > 8) return fail('"items" needs 3 to 8 strings in the right order');
    if (q.items.some((x) => typeof x !== 'string' || !x.trim())) return fail('"items" may only hold non-empty strings');
    if (new Set(q.items.map(norm)).size < 2) fail('"items" are all the same');
  },
  grade: (q, answer) => share(answer, q.items.length, (pos, i) => isRight(q, pos, i)),
};
