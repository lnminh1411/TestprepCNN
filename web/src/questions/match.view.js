import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';
import { board, chip, picture, slot } from './_drag.js';
import { isRight } from './match.logic.js';

export function mount(root, q, ctx) {
  const face = (side, alt) => (typeof side === 'string' ? h('span', { class: 'min-w-0', html: rich(side) }) : picture(ctx.asset(side.image), alt));
  const slots = q.pairs.map((_, s) => slot(`Ô ghép với mục ${s + 1}`, 'w-full'));
  const pieces = board(root, {
    chips: q.pairs.map((p, i) => chip(face(p.right, `Hình ghép ${i + 1}`))),
    order: ctx.order(q.pairs.length, 'right', { force: true }),
    slots,
    changed: ctx.changed,
  });
  const rows = q.pairs.map((p, s) =>
    h('li', { class: 'grid grid-cols-2 gap-2 cursor-pointer', 'data-slot': s },
      h(`div tile tile-${s % 6}`, { style: { 'min-height': '56px', padding: '10px', 'font-size': '16px', 'line-height': '22px' } }, face(p.left, `Hình mục ${s + 1}`)),
      slots[s].hold));
  root.append(h('div', { class: 'grid gap-4 w-full max-w-4xl mx-auto items-start md:grid-cols-[2fr_1fr]' },
    h('ul', { class: 'flex flex-col gap-2 min-w-0' }, rows), pieces.tray));

  const right = (s, i) => isRight(q, s, i);
  return {
    answer: () => (pieces.bySlot().includes(null) ? null : pieces.bySlot()),
    partial: () => pieces.bySlot(),
    lock: pieces.lock,
    retry: () => pieces.retry(right),
    reveal: () => pieces.reveal(right, icon),
    destroy: pieces.destroy,
  };
}
