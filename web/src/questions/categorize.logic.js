import { norm, share } from './_drag.js';

export default {
  type: 'categorize',
  kind: 'graded',
  time: 60,
  validate(q, fail, asset) {
    const names = q.categories;
    if (!Array.isArray(names) || names.length < 2 || names.length > 4) return fail('"categories" needs 2 to 4 strings');
    if (names.some((x) => typeof x !== 'string' || !x.trim())) fail('"categories" may only hold non-empty strings');
    if (!Array.isArray(q.items) || q.items.length < 2) return fail('"items" needs at least 2 tables { text or image, category }');
    const seen = new Set();
    q.items.forEach((item, n) => {
      const name = `items[${n + 1}]`;
      if (!item.text === !item.image) return fail(`"${name}" needs exactly one of "text" or "image"`);
      if (item.image) asset(item.image, `${name}.image`);
      if (!Number.isInteger(item.category) || !(item.category in names)) fail(`"${name}.category" must be a whole number from 0 to ${names.length - 1}`);
      const key = item.image ? `image:${item.image}` : norm(item.text);
      if (seen.has(key)) fail(`"${name}" is the same as an earlier item`);
      seen.add(key);
    });
  },
  /** answer = category index of each item */
  grade: (q, answer) => share(answer, q.items.length, (i, s) => q.items[i].category === s),
};
