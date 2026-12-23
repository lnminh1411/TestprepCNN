import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';
import { board, chip, slot } from './_drag.js';
import { isRight, placeSlots, texts } from './labeling.logic.js';

const BADGE = 'grid place-items-center w-7 h-7 shrink-0 rounded-full bg-accent text-on-accent font-semibold';

/** Draws q.image itself. Slots sit at the pins when they fit, else in a numbered list below the image. */
export function mount(root, q, ctx) {
  const all = texts(q);
  const chips = all.map((text) => chip(h('span', { class: 'min-w-0', html: rich(text) })));
  const slots = q.labels.map((_, s) => slot(`Nhãn cho điểm số ${s + 1}`, 'flex-1'));
  const pieces = board(root, {
    chips,
    order: ctx.order(all.length, 'chips', { force: true }),
    slots,
    changed: ctx.changed,
  });

  const badges = q.labels.map((_, s) => h('span', { class: BADGE }, s + 1));
  const zones = slots.map(({ hold }, s) => h('div', { class: 'flex items-center gap-2 min-w-0 cursor-pointer', 'data-slot': s }, badges[s], hold));
  const pins = q.labels.map((l, s) =>
    h('span', { class: `${BADGE} absolute border-2 border-on-accent cursor-pointer before:absolute before:-inset-1.5`, 'data-slot': s, 'aria-hidden': 'true', style: { left: `${l.x}%`, top: `${l.y}%`, translate: '-50% -50%', 'box-shadow': 'var(--shadow)' } }, s + 1));
  const stage = h('div', { class: 'relative w-fit max-w-full mx-auto' },
    h('img block max-w-full rounded-lg', { src: ctx.asset(q.image), alt: 'Hình cần điền nhãn', draggable: false, style: { 'max-height': '60vh' } }), pins);
  const list = h('div', { class: 'grid gap-2 w-full sm:grid-cols-2' });
  root.append(h('div', { class: 'flex flex-col gap-4 w-full max-w-4xl mx-auto' }, stage, list, pieces.tray));

  let size = null;
  let revealed = false;
  function layout() {
    // Widest chip, measured once while all chips are in the tray, plus slot padding and border.
    size ??= [Math.max(88, ...chips.map((c) => c.offsetWidth + 20)), Math.max(...chips.map((c) => c.offsetHeight)) + 10];
    const spots = revealed ? null : placeSlots(q.labels, stage.clientWidth, stage.clientHeight, ...size);
    const parent = spots ? stage : list;
    zones.forEach((zone, s) => {
      if (zone.parentNode !== parent) parent.append(zone);
      badges[s].hidden = Boolean(spots);
      Object.assign(zone.style, spots
        ? { position: 'absolute', left: `${spots[s].left}px`, top: `${spots[s].top}px`, width: `${size[0]}px`, height: `${size[1]}px` }
        : { position: '', left: '', top: '', width: '', height: '' });
      slots[s].hold.style.background = spots ? 'var(--solid)' : '';
    });
    list.hidden = Boolean(spots);
  }
  list.append(...zones);
  const observer = new ResizeObserver(layout); // also runs when the image has loaded
  observer.observe(stage);

  const right = (s, i) => isRight(q, s, i);
  return {
    answer: () => (pieces.bySlot().includes(null) ? null : pieces.bySlot()),
    partial: () => pieces.bySlot(),
    lock: pieces.lock,
    retry: () => pieces.retry(right),
    reveal() {
      revealed = true;
      layout();
      pieces.reveal(right, icon);
    },
    destroy() {
      observer.disconnect();
      pieces.destroy();
    },
  };
}
