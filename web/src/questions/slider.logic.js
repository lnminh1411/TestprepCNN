const near = (a, b, tolerance = 0) => Math.abs(a - b) <= tolerance + 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export default {
  type: 'slider',
  kind: 'graded',
  time: 30,
  validate(q, fail) {
    for (const f of ['min', 'max', 'answer']) if (!Number.isFinite(q[f])) return fail(`"${f}" must be a number`);
    const { min, max, answer, step = 1, tolerance = 0 } = q;
    if (!(max > min)) fail('"max" must be above "min"');
    if (!(Number.isFinite(step) && step > 0)) return fail('"step" must be a number above 0');
    if (!(Number.isFinite(tolerance) && tolerance >= 0)) return fail('"tolerance" must be 0 or more');
    if (q.unit !== undefined && typeof q.unit !== 'string') fail('"unit" must be text');
    if (answer < min || answer > max) return fail('"answer" must be between "min" and "max"');
    const stops = Math.floor((max - min) / step + 1e-9);
    const stop = min + Math.min(stops, Math.round((answer - min) / step)) * step;
    if (!near(stop, answer, tolerance)) fail('"answer" cannot be reached with this "min" and "step"');
  },
  grade: (q, answer) => (Number.isFinite(answer) && near(answer, q.answer, q.tolerance) ? 1 : 0),
};
