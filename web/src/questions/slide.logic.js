const NEEDS = {
  title: ['title'],
  text: ['text'],
  image: ['image'],
  two_columns: ['left', 'right'],
  big_number: ['number'],
  quote: ['quote'],
  list: ['items'],
};

export default {
  type: 'slide',
  kind: 'content',
  time: 0, // no timer
  validate(q, fail) {
    const needs = NEEDS[q.layout];
    if (!needs) return fail(`"layout" must be one of: ${Object.keys(NEEDS).join(', ')}`);
    for (const field of needs) if (q[field] === undefined || q[field] === '') fail(`layout "${q.layout}" needs "${field}"`);
    for (const field of ['title', 'text', 'left', 'right', 'caption', 'quote', 'author']) {
      if (q[field] !== undefined && typeof q[field] !== 'string') fail(`"${field}" must be text`);
    }
    if (q.number !== undefined && !['string', 'number'].includes(typeof q.number)) fail('"number" must be a number or text');
    if (q.items !== undefined && !(Array.isArray(q.items) && q.items.length && q.items.every((i) => typeof i === 'string' && i.trim()))) {
      fail('"items" must be a list of non-empty texts');
    }
  },
};
