export default {
  type: 'open_ended',
  kind: 'free',
  time: 180,
  validate(q, fail) {
    if (typeof q.sample_answer !== 'string' || !q.sample_answer.trim()) fail('missing "sample_answer"');
    if (q.min_words !== undefined && !(Number.isInteger(q.min_words) && q.min_words > 0)) fail('"min_words" must be a whole number above 0');
  },
};
