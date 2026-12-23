export default {
  type: 'draw',
  kind: 'free',
  time: 180,
  validate(q, fail, asset) {
    if (!q.sample_answer && !q.sample_image) fail('needs "sample_answer" or "sample_image"');
    if (q.sample_image !== undefined) asset(q.sample_image, 'sample_image');
    if (q.sample_answer !== undefined && typeof q.sample_answer !== 'string') fail('"sample_answer" must be text');
  },
};
