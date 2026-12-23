const isPercent = (v) => typeof v === 'number' && v >= 0 && v <= 100;

/** x, w, r are percent of image width. y, h are percent of image height. ratio = image height / width. */
export function inArea(a, { x, y, ratio }) {
  if (a.shape === 'circle') return Math.hypot(x - a.x, (y - a.y) * (ratio > 0 ? ratio : 1)) <= a.r;
  if (a.shape === 'rect') return x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h;
  let inside = false;
  a.points.forEach(([x1, y1], i) => {
    const [x2, y2] = a.points.at(i - 1);
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
  });
  return inside;
}

/** answer = { x, y, ratio } of the pin. */
export default {
  type: 'hotspot',
  kind: 'graded',
  time: 30,
  validate(q, fail) {
    if (!q.image) fail('missing "image"');
    if (!Array.isArray(q.areas) || !q.areas.length) return fail('"areas" needs at least one area');
    q.areas.forEach((a, i) => {
      const bad = (msg) => fail(`"areas" item ${i + 1}: ${msg}`);
      if (a.shape === 'circle') {
        if (![a.x, a.y].every(isPercent) || !(isPercent(a.r) && a.r > 0)) bad('circle needs "x", "y", "r" from 0 to 100, "r" above 0');
      } else if (a.shape === 'rect') {
        if (![a.x, a.y, a.w, a.h, a.x + a.w, a.y + a.h].every(isPercent) || !a.w || !a.h) bad('rect needs "x", "y", "w", "h" in percent and must stay inside the image');
      } else if (a.shape === 'polygon') {
        if (!Array.isArray(a.points) || a.points.length < 3 || !a.points.every((p) => Array.isArray(p) && p.length === 2 && p.every(isPercent))) bad('polygon needs "points" with 3 or more [x, y] from 0 to 100');
      } else bad('"shape" must be "circle", "rect" or "polygon"');
    });
  },
  grade(q, answer) {
    if (!isPercent(answer?.x) || !isPercent(answer.y)) return 0;
    return q.areas.some((a) => inArea(a, answer)) ? 1 : 0;
  },
};
