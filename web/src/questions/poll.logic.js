export default {
  type: 'poll',
  kind: 'opinion',
  time: 30,
  validate(q, fail) {
    const ok = Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 6;
    if (!ok || q.options.some((o) => typeof o !== 'string' || !o.trim())) fail('"options" must be 2 to 6 non-empty texts');
  },
  clean: (q, value) => (Number.isInteger(value) && value >= 0 && value < q.options.length ? value : null),
  tally(q, rows) {
    const counts = q.options.map((_, i) => rows.reduce((sum, r) => sum + (r.value === i ? r.n : 0), 0));
    return { counts, total: counts.reduce((a, b) => a + b, 0) };
  },
};
