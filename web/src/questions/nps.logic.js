import { countSteps } from './scale.logic.js';

export default {
  type: 'nps',
  kind: 'opinion',
  time: 30,
  validate() {},
  clean: (q, value) => (Number.isInteger(value) && value >= 0 && value <= 10 ? value : null),
  /** score: -100..100, null without answers. */
  tally(q, rows) {
    const { counts, total } = countSteps(0, 10, rows);
    const fans = counts[9] + counts[10];
    const critics = counts.slice(0, 7).reduce((a, b) => a + b, 0);
    return { counts, total, score: total ? Math.round(((fans - critics) / total) * 100) : null };
  },
};
