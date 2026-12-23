import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';
import { board, chip, picture } from './_drag.js';

export function mount(root, q, ctx) {
  const slots = q.categories.map((name, s) => ({
    button: h(`button tile tile-${s} w-full`, { type: 'button', style: { 'min-height': '48px', padding: '8px', 'font-size': '16px', 'line-height': '22px' } }, h('span', { html: rich(name) })),
    hold: h('div', { class: 'slot flex-wrap gap-2 w-full flex-1', style: { 'min-height': '96px', 'align-content': 'flex-start', padding: '8px' } }),
  }));
  const pieces = board(root, {
    chips: q.items.map((item, i) => chip(item.image ? picture(ctx.asset(item.image), `Hình ${i + 1}`) : h('span', { class: 'min-w-0', html: rich(item.text) }))),
    order: ctx.order(q.items.length, 'items', { force: true }),
    slots,
    many: true,
    changed: ctx.changed,
  });
  root.append(h('div', { class: 'flex flex-col gap-4 w-full max-w-5xl mx-auto' },
    h('div', { class: `grid grid-cols-2 gap-3 ${['', '', '', 'md:grid-cols-3', 'md:grid-cols-4'][slots.length]}` },
      slots.map(({ button, hold }, s) => h('section', { class: 'flex flex-col gap-2 min-w-0 cursor-pointer', 'data-slot': s }, button, hold))),
    pieces.tray));

  const right = (s, i) => q.items[i].category === s;
  return {
    answer: () => (pieces.at.includes(null) ? null : [...pieces.at]),
    partial: () => [...pieces.at],
    lock: pieces.lock,
    retry: () => pieces.retry(right),
    reveal: () => pieces.reveal(right, icon, q.items.flatMap((item, i) => (pieces.at[i] === item.category ? [] : [[i, item.category]]))),
    destroy: pieces.destroy,
  };
}
