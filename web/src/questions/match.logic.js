import { norm, share } from './_drag.js';

const key = (side) => (typeof side === 'string' ? norm(side) : `image:${side.image}`);

/** Does the right side of pair i fit the left side of pair s? */
export const isRight = (q, s, i) => key(q.pairs[i].right) === key(q.pairs[s].right);

export default {
  type: 'match',
  kind: 'graded',
  time: 60,
  validate(q, fail, asset) {
    if (!Array.isArray(q.pairs) || q.pairs.length < 2) return fail('"pairs" needs at least 2 tables { left, right }');
    const lefts = new Set();
    q.pairs.forEach((pair, n) => {
      for (const field of ['left', 'right']) {
        const side = pair[field];
        const name = `pairs[${n + 1}].${field}`;
        if (typeof side === 'string' ? !side.trim() : !side?.image) return fail(`"${name}" must be a non-empty string or { image = "file" }`);
        if (side.image) asset(side.image, name);
      }
      if (lefts.has(key(pair.left))) fail(`"pairs[${n + 1}].left" is used twice. Only right values may repeat`);
      lefts.add(key(pair.left));
    });
  },
  grade: (q, answer) => share(answer, q.pairs.length, (s, i) => isRight(q, s, i)),
};
