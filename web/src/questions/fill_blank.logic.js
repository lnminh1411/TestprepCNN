import { countBlanks, sameText } from './_text.js';

export const accepted = (q, i) => [q.answers[i]].flat();
export const isRight = (q, i, value) => accepted(q, i).some((a) => sameText(a, value, q.case_sensitive));

export default {
  type: 'fill_blank',
  kind: 'graded',
  time: 45,
  validate(q, fail) {
    if (q.text !== undefined && typeof q.text !== 'string') return fail('"text" must be a string');
    if (q.case_sensitive !== undefined && typeof q.case_sensitive !== 'boolean') fail('"case_sensitive" must be true or false');
    const blanks = q.text === undefined ? 1 : countBlanks(q.text);
    if (!blanks) fail('"text" needs at least one ___');
    if (!Array.isArray(q.answers)) return fail('"answers" must be a list, one item per blank');
    if (q.answers.length !== blanks) fail(`"answers" has ${q.answers.length} items but there are ${blanks} blanks`);
    q.answers.forEach((_, i) => {
      const list = accepted(q, i);
      if (!list.length || !list.every((a) => typeof a === 'string' && a.trim())) fail(`"answers" item ${i} must be text or a list of texts`);
    });
  },
  grade: (q, answer) => q.answers.filter((_, i) => isRight(q, i, answer?.[i])).length / q.answers.length,
};
