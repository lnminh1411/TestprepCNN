export default {
  type: 'drop_pin',
  kind: 'opinion',
  time: 30,
  validate(q, fail) {
    if (!q.image) fail('missing "image"');
  },
  clean(q, value) {
    const ok = (v) => typeof v === 'number' && v >= 0 && v <= 100;
    return ok(value?.x) && ok(value.y) ? { x: Math.round(value.x), y: Math.round(value.y) } : null;
  },
  tally(q, rows) {
    return {
      pins: rows.map(({ value, n }) => ({ x: value.x, y: value.y, n })),
      total: rows.reduce((sum, r) => sum + r.n, 0),
    };
  },
};
