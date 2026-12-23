import { norm, share } from './_drag.js';

/** Chip texts: the labels in order, then the distractors. */
export const texts = (q) => [...q.labels.map((l) => l.text), ...(q.distractors ?? [])];
export const isRight = (q, s, i) => norm(texts(q)[i]) === norm(q.labels[s].text);

const PIN = 16;

/**
 * Top left corners for w x h slots under or over each pin of a W x H image,
 * or null when they do not fit without covering each other or another pin.
 */
export function placeSlots(labels, W, H, w, h) {
  if (w > W) return null;
  const pins = labels.map((l) => ({ x: (l.x / 100) * W, y: (l.y / 100) * H }));
  const boxes = [];
  for (const pin of pins) {
    const left = Math.min(Math.max(pin.x - w / 2, 0), W - w);
    const free = (top) =>
      top >= 0 && top + h <= H &&
      boxes.every((b) => Math.abs(b.left - left) >= w + 4 || Math.abs(b.top - top) >= h + 4) &&
      pins.every((p) => p.x + PIN <= left || p.x - PIN >= left + w || p.y + PIN <= top || p.y - PIN >= top + h);
    const top = [pin.y + PIN + 2, pin.y - PIN - 2 - h].find(free);
    if (top === undefined) return null;
    boxes.push({ left, top });
  }
  return boxes;
}

export default {
  type: 'labeling',
  kind: 'graded',
  time: 60,
  validate(q, fail) {
    if (!q.image) fail('missing "image"'); // the shared checker looks for the file
    if (!Array.isArray(q.labels) || !q.labels.length) return fail('"labels" needs at least one table { text, x, y }');
    q.labels.forEach((l, n) => {
      if (typeof l.text !== 'string' || !l.text.trim()) fail(`"labels[${n + 1}].text" must be a non-empty string`);
      for (const k of ['x', 'y']) if (!(typeof l[k] === 'number' && l[k] >= 0 && l[k] <= 100)) fail(`"labels[${n + 1}].${k}" must be 0 to 100 (percent of the image)`);
    });
    if (q.distractors !== undefined && (!Array.isArray(q.distractors) || q.distractors.some((x) => typeof x !== 'string' || !x.trim()))) {
      fail('"distractors" must be an array of non-empty strings');
    }
  },
  /** answer = chip index at each pin */
  grade: (q, answer) => share(answer, q.labels.length, (s, i) => isRight(q, s, i)),
};
