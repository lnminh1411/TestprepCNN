import { h } from '../lib/dom.js';
import { plain } from './_text.js';
import { mountBlanks } from './fill_blank.view.js';

export function mount(root, q, ctx) {
  const controls = q.blanks.map((b, i) => h('select field', { class: 'w-auto max-w-full align-middle leading-7', 'aria-label': `Ô trống ${i + 1}` },
    h('option', { value: '', class: 'bg-solid text-text' }, 'Chọn'),
    ctx.order(b.options.length, `blank-${i}`).map((o) => h('option', { value: String(o), class: 'bg-solid text-text' }, plain(b.options[o])))));
  return mountBlanks(root, {
    text: q.text,
    controls,
    read: Number,
    right: (i, v) => v === q.blanks[i].answer,
    solution: (i) => q.blanks[i].options[q.blanks[i].answer],
  }, ctx);
}
