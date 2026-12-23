import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';

const text = (value, cls = 'text-lg leading-7') => value !== undefined && h('div', { class: `max-w-full overflow-x-auto wrap-anywhere ${cls}`, html: rich(value) });
const caption = (value) => text(value, 'text-center text-text-2');

const LAYOUTS = {
  title: (q) => text(q.text, 'text-center text-lg leading-7 text-text-2'),
  text: (q) => text(q.text),
  image: () => null, // image and caption are drawn below for every layout
  two_columns: (q) => h('div', { class: 'grid w-full gap-4 sm:grid-cols-2' }, [q.left, q.right].map((side) => h('div card', { class: 'min-w-0 p-4' }, text(side)))),
  big_number: (q) => text(q.number, 'text-center font-display text-6xl leading-tight font-semibold text-accent-text sm:text-8xl'),
  quote: (q) => h('figure', { class: 'max-w-full text-center' },
    h('blockquote', null, text(q.quote, 'font-display text-2xl leading-9 font-semibold')),
    q.author && h('figcaption', { class: 'mt-3 text-text-2', html: rich(q.author) })),
  list: (q) => h('ul', { class: 'max-w-full list-disc space-y-3 pl-6' }, q.items.map((item) => h('li', null, text(item)))),
};

export function mount(root, q, ctx) {
  const big = q.layout === 'title';
  root.append(h('div card rise', { class: 'flex min-h-64 flex-col items-center justify-center gap-5 p-5 sm:p-10' },
    q.title && h('h2', { class: `max-w-full text-center wrap-anywhere ${big ? 'text-3xl leading-tight sm:text-5xl' : 'text-2xl leading-8'}`, html: rich(q.title) }),
    LAYOUTS[q.layout](q),
    q.image && h('img', { src: ctx.asset(q.image), alt: q.caption ? '' : 'Hình minh họa', class: 'max-h-[60vh] max-w-full rounded' }),
    caption(q.caption)));
  return { answer: () => true, lock() {}, reveal() {}, destroy() {} };
}
