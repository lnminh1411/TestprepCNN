import { isIndex, validateOptions } from './multiple_choice.logic.js';

export function validateIndexes(q, n, fail) {
  if (!Array.isArray(q.answer) || !q.answer.length) return fail('"answer" must be a list with 1 or more indexes');
  if (!q.answer.every((i) => isIndex(i, n))) fail(`"answer" indexes must be from 0 to ${n - 1}`);
  if (new Set(q.answer).size < q.answer.length) fail('"answer" has the same index twice');
}

export default {
  type: 'multi_select',
  kind: 'graded',
  erases: true,
  time: 45,
  validate(q, fail, asset) {
    validateOptions(q, fail, asset);
    validateIndexes(q, q.options?.length, fail);
  },
  grade(q, answer) {
    const picks = [...new Set(answer ?? [])];
    const right = picks.filter((i) => q.answer.includes(i)).length;
    return Math.max(0, right - (picks.length - right)) / q.answer.length;
  },
};
