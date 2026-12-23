import { cleanShort } from './word_cloud.logic.js';

export default {
  type: 'brainstorm',
  kind: 'opinion',
  time: 60,
  validate() {},
  clean: (q, value) => cleanShort(value),
  /** Never returns what anyone wrote. */
  tally: (q, rows) => ({ total: rows.reduce((sum, r) => sum + r.n, 0) }),
};
