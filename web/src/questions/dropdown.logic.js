import { countBlanks } from './_text.js';
import { isIndex } from './multiple_choice.logic.js';

export default {
  type: 'dropdown',
  kind: 'graded',
  time: 45,
  validate(q, fail) {
    if (typeof q.text !== 'string') return fail('missing "text"');
    const n = countBlanks(q.text);
    if (!n) fail('"text" needs at least one ___');
    if (!Array.isArray(q.blanks)) return fail('"blanks" must be a list, one table per blank');
    if (q.blanks.length !== n) fail(`"blanks" has ${q.blanks.length} items but "text" has ${n} blanks`);
    q.blanks.forEach(({ options, answer }, i) => {
      if (!Array.isArray(options) || options.length < 2 || !options.every((o) => typeof o === 'string' && o.trim())) fail(`"blanks" item ${i}: "options" needs 2 or more texts`);
      else if (options.some((o) => /\\[a-z]|[{}]|\*\*|<u>/i.test(o))) fail(`"blanks" item ${i}: a dropdown option cannot show LaTeX commands or bold. Use plain text like 1/2 or √3`);
      else if (new Set(options.map((o) => o.normalize('NFC').trim())).size < options.length) fail(`"blanks" item ${i}: two options are the same`);
      else if (!isIndex(answer, options.length)) fail(`"blanks" item ${i}: "answer" must be the index of an option, starting at 0`);
    });
  },
  grade: (q, answer) => q.blanks.filter((b, i) => answer?.[i] === b.answer).length / q.blanks.length,
};
