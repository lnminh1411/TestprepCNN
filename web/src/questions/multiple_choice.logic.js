export const isIndex = (i, n) => Number.isInteger(i) && i >= 0 && i < n;

export function validateOptions(q, fail, asset) {
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) return fail('"options" needs 2 to 6 items');
  q.options.forEach((o, i) => {
    const { text, image } = typeof o === 'string' ? { text: o } : o;
    if (!text && !image) fail(`"options" item ${i} needs text or an image`);
    if (image !== undefined) asset(image, `options[${i}].image`);
  });
  const keys = q.options.map((o) => JSON.stringify(typeof o === 'string' ? [o.normalize('NFC').trim()] : [o.text?.normalize('NFC').trim(), o.image]));
  keys.forEach((k, i) => { if (keys.indexOf(k) < i) fail(`"options" item ${i} is the same as an earlier option`); });
}

export default {
  type: 'multiple_choice',
  kind: 'graded',
  erases: true,
  time: 30,
  validate(q, fail, asset) {
    validateOptions(q, fail, asset);
    if (!isIndex(q.answer, q.options?.length)) fail('"answer" must be the index of an option, starting at 0');
  },
  grade: (q, answer) => (answer === q.answer ? 1 : 0),
};
