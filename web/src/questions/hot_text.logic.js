import { splitHot } from './_text.js';
import multi, { validateIndexes } from './multi_select.logic.js';

export default {
  type: 'hot_text',
  kind: 'graded',
  time: 45,
  validate(q, fail) {
    if (typeof q.text !== 'string') return fail('missing "text"');
    const n = splitHot(q.text).filter((p) => p.index !== undefined).length;
    if (n < 2) return fail('"text" needs 2 or more [[pieces]]');
    validateIndexes(q, n, fail);
  },
  grade: multi.grade,
};
