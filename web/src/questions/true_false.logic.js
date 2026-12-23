export default {
  type: 'true_false',
  kind: 'graded',
  time: 20,
  validate(q, fail) {
    if (typeof q.answer !== 'boolean') fail('"answer" must be true or false');
  },
  grade: (q, answer) => (answer === q.answer ? 1 : 0),
};
