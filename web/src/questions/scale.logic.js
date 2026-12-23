export const range = (q) => ({ min: q.min ?? 1, max: q.max ?? 5 });

export function countSteps(min, max, rows) {
  const counts = Array(max - min + 1).fill(0);
  for (const { value, n } of rows) if (Number.isInteger(value) && value >= min && value <= max) counts[value - min] += n;
  return { counts, total: counts.reduce((a, b) => a + b, 0) };
}

export default {
  type: 'scale',
  kind: 'opinion',
  time: 30,
  validate(q, fail) {
    const { min, max } = range(q);
    if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max) fail('"min" and "max" must be whole numbers, "min" below "max"');
    else if (max - min > 10) fail('"min" to "max" may have at most 11 steps');
    for (const f of ['min_label', 'max_label']) if (q[f] !== undefined && typeof q[f] !== 'string') fail(`"${f}" must be text`);
  },
  clean(q, value) {
    const { min, max } = range(q);
    return Number.isInteger(value) && value >= min && value <= max ? value : null;
  },
  /** counts[0] belongs to min. average is null without answers. */
  tally(q, rows) {
    const { min, max } = range(q);
    const { counts, total } = countSteps(min, max, rows);
    const sum = counts.reduce((s, n, i) => s + n * (min + i), 0);
    return { counts, total, average: total ? sum / total : null };
  },
};
