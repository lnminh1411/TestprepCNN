import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';
import { board, chip, fillBlanks, markBlanks, slot } from './_drag.js';
import { isRight, texts } from './drag_drop.logic.js';

export function mount(root, q, ctx) {
  const slots = q.answers.map((_, s) => slot(`Chỗ trống ${s + 1}`, 'align-middle my-1 cursor-pointer'));
  slots.forEach(({ hold }, s) => hold.setAttribute('data-slot', s));
  const all = texts(q);
  const pieces = board(root, {
    chips: all.map((text) => chip(h('span', { class: 'min-w-0', html: rich(text) }))),
    order: ctx.order(all.length, 'chips', { force: true }),
    slots,
    changed: ctx.changed,
  });
  const text = h('div', { class: 'card p-4 text-lg leading-10', style: { 'overflow-wrap': 'anywhere' }, html: rich(markBlanks(q.text)) });
  fillBlanks(text, slots.map((s) => s.hold));
  root.append(h('div', { class: 'flex flex-col gap-4 w-full max-w-3xl mx-auto' }, text, pieces.tray));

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
