const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
export const samePoint = (p, q) => same(p[0], q[0]) && same(p[1], q[1]);

export const setup = (q) => ({ xr: q.x_range ?? [-5, 5], yr: q.y_range ?? [-5, 5], mode: q.mode ?? 'points', snap: q.snap ?? 1 });

/** The right points in the same form as a student answer. */
export function key(q) {
  const { mode } = setup(q);
  return mode === 'points' ? q.answer : mode === 'line' ? q.answer.points : [q.answer.vertex, q.answer.point];
}

/** Two points that define a curve: different for a line, off the vertex in both directions for a parabola. */
export const defines = (mode, [p, q]) => (mode === 'line' ? !samePoint(p, q) : !same(p[0], q[0]) && !same(p[1], q[1]));

const isPoint = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const bend = ([[h, k], [x, y]]) => (y - k) / (x - h) ** 2;
const onLine = ([[x1, y1], [x2, y2]], [x, y]) => same((x2 - x1) * (y - y1), (y2 - y1) * (x - x1));

/** answer = [[x,y],...]. line: the 2 points. parabola: [vertex, other point]. */
export default {
  type: 'graphing',
  kind: 'graded',
  time: 60,
  validate(q, fail) {
    const { xr, yr, mode, snap } = setup(q);
    for (const [name, r] of [['x_range', xr], ['y_range', yr]]) if (!isPoint(r) || r[0] >= r[1]) return fail(`"${name}" must be [low, high]`);
    if (!(Number.isFinite(snap) && snap > 0)) return fail('"snap" must be a number above 0');
    if (!['points', 'line', 'parabola'].includes(mode)) return fail('"mode" must be "points", "line" or "parabola"');
    const shape = { points: '[[x, y], ...]', line: '{ points = [[x1, y1], [x2, y2]] }', parabola: '{ vertex = [h, k], point = [x, y] }' }[mode];
    const points = q.answer && key(q);
    if (!Array.isArray(points) || !points.length || !points.every(isPoint) || (mode === 'line' && points.length !== 2)) return fail(`"answer" must be ${shape}`);
    for (const [x, y] of points) {
      if (x < xr[0] || x > xr[1] || y < yr[0] || y > yr[1]) fail(`"answer" point [${x}, ${y}] is outside the ranges`);
      if (![x, y].every((v) => same(v / snap, Math.round(v / snap)))) fail(`"answer" point [${x}, ${y}] is not on the "snap" grid`);
    }
    if (mode === 'points' && points.some((p, i) => points.findIndex((o) => samePoint(o, p)) < i)) fail('"answer" has the same point twice');
    if (mode === 'line' && !defines(mode, points)) fail('"answer" needs two different points');
    if (mode === 'parabola' && !defines(mode, points)) fail('"answer" point must differ from the vertex in both x and y');
  },
  grade(q, answer) {
    if (!Array.isArray(answer) || !answer.every(isPoint)) return 0;
    const { mode } = setup(q);
    const right = key(q);
    if (mode === 'points') {
      const hits = right.filter((p) => answer.some((a) => samePoint(a, p))).length;
      const extra = answer.filter((a) => !right.some((p) => samePoint(a, p))).length;
      return Math.max(0, hits - extra) / right.length;
    }
    if (answer.length !== 2 || !defines(mode, answer)) return 0;
    const ok = mode === 'line' ? answer.every((p) => onLine(right, p)) : samePoint(answer[0], right[0]) && same(bend(answer), bend(right));
    return ok ? 1 : 0;
  },
};
